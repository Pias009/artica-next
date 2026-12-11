import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { AssistantDesk } from "@/components/assistant/AssistantDesk";
import { KaiAvatar } from "@/components/assistant/KaiParts";
import "@/components/assistant/kai.css";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { ASSISTANT } from "@/lib/assistant/persona";
import { COMPANY } from "@/lib/company";

export const generateMetadata = (): Promise<Metadata> =>
  editableMeta({
    title: `Ask ${ASSISTANT.name}, our trade assistant`,
    description: "Get style picks for your market and season, MOQ and payment terms, shipping to your country, and send a wholesale inquiry, in a chat.",
    path: "/assistant",
  });

const CAN = [
  "Pick styles that sell in your country and season",
  "Show what's selling now and what buyers ask for most",
  "Explain MOQ, case packs, samples, payment and lead times",
  "Check shipping, import rules and container loads to your market",
  "Prepare your inquiry and send it to the trade desk",
];
const PLAN = [
  "Which season you can still catch, and the date to order by",
  "A first order for your budget, by style and case",
  "Landed cost, margin, break-even and the cash it needs",
];

/*
 * The words beside the chat are the admin panel's to change (Pages → Kai, the trade assistant). The assistant's name
 * comes from its persona (lib/assistant/persona.ts), so the chat and the page always agree on it.
 */
const PATH = "/assistant";

/** The chat with Kai on its own page: the same conversation as the pop-up, with room for product grids. */
export default function AssistantPage() {
  return (
    <div className="wrap grid gap-6 pt-8 pb-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10 lg:pt-12">
      <aside className="grid content-start gap-5 max-lg:contents">
        <SectionScope id="intro" path={PATH}>
          <div className="flex items-center gap-3">
            <KaiAvatar className="size-14 text-[22px]" />
            <div>
              <h1 className="font-headline text-[32px] leading-tight font-semibold tracking-[-0.015em]">{ASSISTANT.name}</h1>
              <Txt as="p" k="role" label="What the assistant is, under its name" className="text-[14px] text-ink-2">
                {ASSISTANT.role}
              </Txt>
            </div>
          </div>
        </SectionScope>
        <SectionScope id="help" path={PATH}>
          <div className="grid content-start gap-5 max-lg:order-last">
            {(
              [
                ["trade", "Trade help", CAN],
                ["plan", "Business plan", PLAN],
              ] as const
            ).map(([id, title, list]) => (
              <div key={id}>
                <Txt as="h2" k={`${id}-title`} label={`${title}: heading`} className="block text-[13px] font-semibold tracking-[0.04em] text-muted uppercase">
                  {title}
                </Txt>
                <ul className="mt-2 grid gap-2 text-[14px] text-ink-2">
                  {list.map((c, i) => (
                    <li key={c} className="flex gap-2">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                      <Txt k={`${id}-${i + 1}`} label={`${title}: point ${i + 1}`}>
                        {c}
                      </Txt>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <Link href="/business-plan" className="text-[14px] font-semibold text-brand hover:underline max-sm:py-3">
              <Txt k="planner-link" label="Link: the business planner">
                Prefer forms? Open the business planner →
              </Txt>
            </Link>
            <p className="kai-glass rounded-[20px] p-4 text-[13px] text-ink-2">
              <Txt k="note" label="Note: what the assistant is">
                {`${ASSISTANT.name} is an AI assistant: it answers from our catalog and terms, and the trade desk confirms every price and order. Prefer a person? Write to`}
              </Txt>{" "}
              <a href={`mailto:${COMPANY.email.general}`} className="font-semibold underline">
                {COMPANY.email.general}
              </a>{" "}
              <Txt k="note-or" label="Note: before the inquiry link">
                or
              </Txt>{" "}
              <Link href="/inquiry" className="font-semibold underline">
                <Txt k="note-link" label="Note: inquiry link">
                  send an inquiry
                </Txt>
              </Link>
              .
            </p>
          </div>
        </SectionScope>
      </aside>
      <section
        aria-label={`Chat with ${ASSISTANT.name}`}
        className="kai-glass relative isolate h-[calc(100dvh-170px)] min-h-[520px] overflow-hidden rounded-[32px] p-4 sm:p-6"
      >
        <span aria-hidden="true" className="kai-ambient" />
        <SectionScope id="chat" path={PATH}>
          <AssistantDesk />
        </SectionScope>
      </section>
    </div>
  );
}
