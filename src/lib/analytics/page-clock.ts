import { VISIT_GAP } from "./footprint";

/** Time stops counting after this long without a touch, scroll or key: the page is open but nobody is there. */
export const IDLE = 5 * 60_000;

/** How long one opened page has really been looked at. Pure, with the time passed in: components/Track.tsx drives it. */
export function pageClock(start: number, visible: boolean) {
  let ms = 0;
  let touched = start;
  let last = start;
  let since: number | null = visible ? start : null;
  /** Adds the time since the last count, up to when the visitor was last there. */
  const count = (now: number) => {
    if (since === null) return;
    const until = Math.max(since, Math.min(now, touched + IDLE));
    ms += until - since;
    last = until;
    since = until < now ? null : now;
  };
  return {
    counting: () => since !== null,
    /** The time so far, and how long ago the visitor was last there. */
    read(now: number) {
      count(now);
      return { ms, ago: Math.max(0, now - last) };
    },
    /** A sign of the visitor. "back": counting again after a pause; "new": away so long that it's a new visit. */
    touch(now: number): "on" | "back" | "new" {
      count(now); // what came before first, so a pause (or a sleeping laptop) isn't counted as reading
      touched = now;
      if (since !== null) return "on";
      if (now - last > VISIT_GAP) return "new";
      since = last = now;
      return "back";
    },
    /** Put away. False when it already was: closing a tab hours later is no sign of the visitor. */
    hide(now: number) {
      const was = since !== null;
      count(now);
      since = null;
      return was;
    },
  };
}
