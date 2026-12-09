import "server-only";
import { database, dbReady } from "../leads/db";

/*
 * Vela's memory of the headline figures: one snapshot per day (`vela_snapshots`, _id "YYYY-MM-DD", UTC), kept up to
 * date while the HQ is open, so she can say what moved since yesterday and since last week. Read and written softly:
 * without a database, or if a write fails, there are simply no changes to report.
 */

export type Figures = {
  inquiries30: number;
  visits7: number;
  waiting: number;
  overdue: number;
  medianReplyHours: number | null;
  jsErrors7: number;
};
type Snapshot = { _id: string; at: Date; figures: Figures };

export type Change = { key: keyof Figures; label: string; now: number; then: number; delta: number; better: boolean | null };
export type Changes = { sinceYesterday: Change[]; sinceLastWeek: Change[] };

const snapshots = () => database().collection<Snapshot>("vela_snapshots");
const day = (d: Date) => d.toISOString().slice(0, 10);
const DAY = 86_400_000;

/** What each figure is called, and whether going up is good (null: neither). */
const META: Record<keyof Figures, { label: string; up: boolean | null }> = {
  inquiries30: { label: "Inquiries (30 d)", up: true },
  visits7: { label: "Visits (7 d)", up: true },
  waiting: { label: "Waiting for a reply", up: false },
  overdue: { label: "Overdue", up: false },
  medianReplyHours: { label: "Median reply (h)", up: false },
  jsErrors7: { label: "JS errors (7 d)", up: false },
};

let wroteAt = 0;

/** Keeps today's snapshot current (at most every 10 minutes per server) and returns the changes against earlier days. */
export async function remember(figures: Figures): Promise<Changes> {
  if (!dbReady()) return { sinceYesterday: [], sinceLastWeek: [] };
  try {
    const now = new Date();
    if (Date.now() - wroteAt > 10 * 60_000) {
      wroteAt = Date.now();
      await snapshots().updateOne({ _id: day(now) }, { $set: { at: now, figures } }, { upsert: true });
    }
    const [yesterday, lastWeek] = await Promise.all([
      snapshots().findOne({ _id: day(new Date(now.getTime() - DAY)) }),
      snapshots().findOne({ _id: day(new Date(now.getTime() - 7 * DAY)) }),
    ]);
    return { sinceYesterday: diff(figures, yesterday?.figures), sinceLastWeek: diff(figures, lastWeek?.figures) };
  } catch (e) {
    console.error("[vela] snapshot", e);
    return { sinceYesterday: [], sinceLastWeek: [] };
  }
}

/** The figures that moved, biggest moves first. */
export function diff(now: Figures, then: Figures | undefined): Change[] {
  if (!then) return [];
  return (Object.keys(META) as (keyof Figures)[])
    .flatMap((key) => {
      const a = now[key];
      const b = then[key];
      if (a == null || b == null) return [];
      const delta = Math.round((a - b) * 10) / 10;
      if (!delta) return [];
      const up = META[key].up;
      return [{ key, label: META[key].label, now: a, then: b, delta, better: up === null ? null : up === delta > 0 }];
    })
    .sort((x, y) => Math.abs(y.delta / (y.then || 1)) - Math.abs(x.delta / (x.then || 1)));
}
