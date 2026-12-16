import "server-only";
import { createGoogle } from "@ai-sdk/google";
import { gateway, wrapLanguageModel, type JSONValue, type LanguageModel } from "ai";

/**
 * Which AI model Kai thinks with. In order of preference:
 *   GOOGLE_GENERATIVE_AI_API_KEY  Gemini, direct (Google AI Studio). Models in ASSISTANT_GEMINI_MODELS, tried in
 *                                 order when one is busy or slow to start; default gemini-3.5-flash-lite, then
 *                                 gemini-3.5-flash. (Measured Dec 2026: flash took 20–40 s to start each call, even at
 *                                 minimal thinking, and a reply is 2–4 calls; flash-lite starts in about 1 s.)
 *   ASSISTANT_START_TIMEOUT_MS    how long a model may take to start answering before the next one is asked
 *                                 (default 8000). The last model in the list is always waited for.
 *   AI_GATEWAY_API_KEY / ASSISTANT_MODEL  any model through the Vercel AI Gateway (ASSISTANT_MODEL, with
 *                                 ASSISTANT_FALLBACKS), e.g. spacexai/grok-4.20-non-reasoning.
 * Neither set: Kai answers with its offline engine (local.ts). Limits and pauses: budget.ts.
 */

const list = (v: string | undefined, d: string) =>
  (v || d)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export const provider = (): "gemini" | "gateway" | null =>
  process.env.GOOGLE_GENERATIVE_AI_API_KEY ? "gemini" : process.env.AI_GATEWAY_API_KEY || process.env.ASSISTANT_MODEL ? "gateway" : null;

export const aiReady = () => provider() !== null;

/** "Busy", "too many", server errors and dropped connections: worth trying the next model. Bad requests aren't. */
const retryable = (e: unknown) => {
  const status = (e as { statusCode?: number })?.statusCode;
  return status === undefined || status === 429 || status >= 500;
};

const START_MS = Number(process.env.ASSISTANT_START_TIMEOUT_MS) > 0 ? Number(process.env.ASSISTANT_START_TIMEOUT_MS) : 8000;

/**
 * Asks each model in turn until one starts answering: a model that fails with a retryable error, or hasn't started
 * within START_MS, is dropped (its request aborted) for the next. The last model gets no time limit. A stream counts as
 * started once the provider has responded, so the timer never cuts a reply that is already flowing.
 */
async function firstToStart<T>(models: unknown[], outer: AbortSignal | undefined, call: (model: never, signal: AbortSignal) => PromiseLike<T>): Promise<T> {
  let error: unknown;
  for (const [i, model] of models.entries()) {
    const last = i === models.length - 1;
    const ctl = new AbortController();
    const stop = () => ctl.abort(outer?.reason);
    outer?.addEventListener("abort", stop, { once: true });
    let slow = false;
    const timer = last ? undefined : setTimeout(() => ((slow = true), ctl.abort(new Error(`model didn't start within ${START_MS} ms`))), START_MS);
    try {
      return await call(model as never, outer?.aborted ? AbortSignal.abort(outer.reason) : ctl.signal);
    } catch (e) {
      error = e;
      if (outer?.aborted || (!slow && !retryable(e))) throw e;
      console.warn(`[assistant] model ${i + 1} of ${models.length} ${slow ? "was too slow" : "failed"}, trying the next`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw error;
}

let cached: { model: LanguageModel; providerOptions: Record<string, Record<string, JSONValue>> } | null = null;

/** The model to call and its options: Gemini with fallbacks, or the gateway. Built once per server instance. */
export function kaiModel() {
  if (cached) return cached;
  if (provider() === "gemini") {
    const google = createGoogle();
    const models = list(process.env.ASSISTANT_GEMINI_MODELS, "gemini-3.5-flash-lite,gemini-3.5-flash").map((id) => google(id));
    // when a model is busy, out of quota or slow to start, the same request goes to the next one before Kai gives up
    const model = wrapLanguageModel({
      model: models[0],
      middleware: {
        specificationVersion: "v4",
        wrapStream: ({ params }) => firstToStart(models, params.abortSignal, (m: (typeof models)[number], signal) => m.doStream({ ...params, abortSignal: signal })),
        wrapGenerate: ({ params }) => firstToStart(models, params.abortSignal, (m: (typeof models)[number], signal) => m.doGenerate({ ...params, abortSignal: signal })),
      },
    });
    // minimal thinking: Kai's answers come from its tools, so reasoning tokens would be spent for nothing
    cached = { model, providerOptions: { google: { thinkingConfig: { thinkingLevel: "minimal" } } } };
  } else {
    cached = {
      model: gateway(process.env.ASSISTANT_MODEL || "spacexai/grok-4.20-non-reasoning"),
      providerOptions: { gateway: { models: list(process.env.ASSISTANT_FALLBACKS, "deepseek/deepseek-v4.1-flash,zai/glm-5.3-flash") } },
    };
  }
  return cached;
}
