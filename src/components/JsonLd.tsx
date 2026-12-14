import { absoluteUrl, ORG_ID } from "@/lib/site";

/** Structured data for search and AI answer engines. "<" is escaped so no text can close the script tag early. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/**
 * A page of the site as what it is (an about page, a contact page…), placed under Home in a breadcrumb and tied to the
 * company, so search and answer engines know which page speaks for which part of the business. `main` is what the page
 * is about, when it is one thing (the private-label service).
 */
export function PageLd({
  type = "WebPage",
  path,
  name,
  description,
  main,
}: {
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  path: string;
  name: string;
  description: string;
  main?: object;
}) {
  const url = absoluteUrl(path);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": type,
        "@id": `${url}#page`,
        name,
        description,
        url,
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", url: absoluteUrl("/") },
        about: { "@id": ORG_ID },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name, item: url },
          ],
        },
        ...(main && { mainEntity: main }),
      }}
    />
  );
}
