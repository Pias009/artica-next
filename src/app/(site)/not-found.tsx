import { NotFoundBody } from "@/components/NotFoundBody";

/** notFound() on a public page (a news post, a product): the site layout already gives it the header and footer. */
export default function NotFound() {
  return <NotFoundBody />;
}
