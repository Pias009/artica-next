"use client";

import { Chat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { NEEDS_KEY, PLAN_KEY, type KaiMode } from "./kai";
import type { KaiMessage } from "@/lib/assistant/tools";
import { useInquiry } from "@/lib/store";

/*
 * Kai has two desks: trade help (styles, terms, shipping, inquiries) and business planning (timing, what to order,
 * landed cost, cash). Each desk is its own conversation per browser tab, shared by the pop-up panel and the
 * /assistant page, kept in sessionStorage so it survives page changes and reloads but not closing the tab. Each
 * request tells the server the desk, the page and the styles on the visitor's inquiry list; the planning desk also
 * sends what the visitor entered in the business planner (kept in their browser).
 */

const KEY: Record<KaiMode, string> = { trade: "kai-chat", plan: "kai-plan" };
const chats: Partial<Record<KaiMode, Chat<KaiMessage>>> = {};

export function kaiChat(mode: KaiMode = "trade"): Chat<KaiMessage> {
  // on the server every render gets its own (empty) chat: nothing is shared between visitors
  if (typeof window === "undefined") return make(mode);
  return (chats[mode] ??= make(mode));
}

/** The visitor's plan, for the planning desk. What they typed freely stays here: Kai only learns whether sizes were given. */
function planProfile() {
  try {
    const input = JSON.parse(localStorage.getItem(PLAN_KEY) ?? "null");
    if (!input || typeof input !== "object") return undefined;
    const { notes, sizes, ...needs } = JSON.parse(localStorage.getItem(NEEDS_KEY) ?? "null") ?? {};
    void notes;
    return { input, needs: { ...needs, sizes: sizes ? "Given" : "" } };
  } catch {
    return undefined;
  }
}

function make(mode: KaiMode) {
  return new Chat<KaiMessage>({
    id: mode === "plan" ? "kai-plan" : "kai",
    transport: new DefaultChatTransport({
      api: "/api/assistant",
      prepareSendMessagesRequest: ({ messages, body }) => ({
        body: {
          ...body,
          mode,
          messages: messages.slice(-20),
          page: location.pathname,
          list: useInquiry.getState().lines.map((l) => l.id),
          ...(mode === "plan" && { plan: planProfile() }),
        },
      }),
    }),
    onFinish: ({ messages }) => save(mode, messages),
  });
}

export function save(mode: KaiMode, messages: KaiMessage[]) {
  try {
    sessionStorage.setItem(KEY[mode], JSON.stringify(messages.slice(-30)));
  } catch {
    // storage blocked or full: the chat still works, it just won't survive a reload
  }
}

export function saved(mode: KaiMode): KaiMessage[] {
  try {
    const list = JSON.parse(sessionStorage.getItem(KEY[mode]) ?? "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function forget(mode: KaiMode) {
  try {
    sessionStorage.removeItem(KEY[mode]);
  } catch {}
}
