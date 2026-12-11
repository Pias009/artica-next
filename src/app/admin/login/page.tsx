import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginCard } from "./LoginCard";
import { SignInForm } from "./SignInForm";
import { homeOf } from "@/lib/admin/roles";
import { currentAdmin } from "@/lib/admin/auth";
import { adminHref } from "@/lib/admin/door-server";
import { aboutPhoto } from "@/lib/about-photos";

export const metadata: Metadata = { title: "Sign in" };

/** The floors behind the desk, shown one after another behind the card, each with its name. */
const FLOORS = [
  { slug: "hero-showroom", name: "The showroom" },
  { slug: "hero-sewing-hall", name: "The sewing hall" },
  { slug: "hero-production-floor", name: "The production floor" },
  { slug: "hero-warehouse", name: "The warehouse" },
].flatMap((f) => {
  const p = aboutPhoto(f.slug);
  return p ? [{ ...f, src: p.src }] : [];
});

/**
 * Admin sign-in: the company's own floors drift past behind a pane of glass (globals.css: .login-*). Each photo
 * fades in, slowly pushes closer, and hands over to the next; the caption under the card names the room on show.
 */
export default async function SignInPage() {
  const who = await currentAdmin();
  if (who) redirect(await adminHref(homeOf(who.access)));
  return (
    <main className="login-page">
      <div aria-hidden className="login-floors">
        {FLOORS.map((f, i) => (
          <Image key={f.slug} src={f.src} alt="" fill priority={i === 0} sizes="100vw" className="login-floor" style={{ animationDelay: `${i * 7}s` }} />
        ))}
        <span className="login-wash" />
      </div>

      <LoginCard>
        <SignInForm />
      </LoginCard>

      <p className="login-caption" aria-hidden>
        {FLOORS.map((f, i) => (
          <span key={f.slug} style={{ animationDelay: `${i * 7}s` }}>
            {f.name} &middot; Guangzhou
          </span>
        ))}
      </p>
    </main>
  );
}
