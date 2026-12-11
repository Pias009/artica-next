import { peekAdmin, sessions } from "@/lib/admin/auth";
import { activeNow } from "@/lib/admin/team";

/**
 * The panel's heartbeat (components/admin/Presence.tsx). `busy` means the person is really using it, which marks them
 * active now; it doesn't move the session's idle deadline, so an open tab still signs out after 2 idle hours. The
 * answer carries their access, so a tab notices a changed role, and for super admins, who's active.
 */
export async function POST(req: Request) {
  const who = await peekAdmin().catch(() => null);
  if (!who) return Response.json({ error: "Signed out" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { path?: unknown; busy?: unknown } | null;
  const path = typeof body?.path === "string" && /^\/admin[\w/-]{0,120}$/.test(body.path) ? body.path : "/admin";
  if (body?.busy === true) await sessions().updateOne({ _id: who.session._id }, { $set: { activeAt: new Date(), path } });
  return Response.json(
    { access: [who.access.role, ...who.access.permissions].join(","), active: who.access.super ? await activeNow() : null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
