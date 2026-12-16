import { SiteChrome } from "@/components/SiteChrome";
import { NotFoundBody } from "@/components/NotFoundBody";

/**
 * Unmatched addresses. It sits outside (site)/, so it brings the site chrome itself. A page inside (site)/ that calls
 * notFound() (a news post, a product) gets (site)/not-found.tsx instead, already inside the site layout's chrome.
 */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundBody />
    </SiteChrome>
  );
}
