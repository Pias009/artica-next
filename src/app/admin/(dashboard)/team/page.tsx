import type { Metadata } from "next";
import { Team } from "@/components/admin/views/Team";
import { requireSuper } from "@/lib/admin/auth";
import { teamData } from "@/lib/admin/team";

export const metadata: Metadata = { title: "Team" };

/** The super admin's: who may use the panel, what each role opens, and who's active now. */
export default async function TeamPage() {
  const { admin } = await requireSuper();
  return <Team data={await teamData(admin._id.toHexString())} />;
}
