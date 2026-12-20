import { useEffect } from "react";

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute canonical URL of this page. */
  url: string;
  locale: string;
  type: "article" | "website";
  /** Absolute URLs of the same page per language, used for hreflang. */
  alternates?: Record<string, string>;
  defaultAlternate?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>;
}

const SITE_NAME = "Sergey Grigorash";

const upsert = (selector: string, create: () => HTMLElement, attribute: string, value: string) => {
  let element = document.head.querySelector<HTMLElement>(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
};

const metaTag = (key: "name" | "property", name: string, content: string) =>
  upsert(
    `meta[${key}="${name}"]`,
    () => {
      const meta = document.createElement("meta");
      meta.setAttribute(key, name);
      return meta;
    },
    "content",
    content
  );

const linkTag = (selector: string, attributes: Record<string, string>, href: string) =>
  upsert(
    selector,
    () => {
      const link = document.createElement("link");
      Object.entries(attributes).forEach(([name, value]) => link.setAttribute(name, value));
      return link;
    },
    "href",
    href
  );

// Per-page head tags for pages other than the home page. The prerender step
// snapshots the DOM after this runs, so crawlers get the same tags.
const usePageMeta = (meta: PageMeta): void => {
  const serialized = JSON.stringify(meta);

  useEffect(() => {
    const current: PageMeta = JSON.parse(serialized);

    document.title = `${current.title} — ${SITE_NAME}`;
    metaTag("name", "description", current.description);
    metaTag("property", "og:title", current.title);
    metaTag("property", "og:description", current.description);
    metaTag("property", "og:url", current.url);
    metaTag("property", "og:type", current.type);
    metaTag("property", "og:locale", current.locale);
    linkTag('link[rel="canonical"]', { rel: "canonical" }, current.url);

    if (current.noindex) {
      metaTag("name", "robots", "noindex");
    }

    if (current.alternates) {
      Object.entries(current.alternates).forEach(([lang, href]) =>
        linkTag(`link[rel="alternate"][hreflang="${lang}"]`, { rel: "alternate", hreflang: lang }, href)
      );
      if (current.defaultAlternate) {
        linkTag(
          'link[rel="alternate"][hreflang="x-default"]',
          { rel: "alternate", hreflang: "x-default" },
          current.defaultAlternate
        );
      }
    }

    document.head.querySelector('script[data-page="post"]')?.remove();
    if (current.jsonLd) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.page = "post";
      // Escape "<" so Puppeteer's page.content() cannot emit a raw "</script>" into prerendered HTML.
      script.textContent = JSON.stringify(current.jsonLd).replace(/</g, "\\u003c");
      document.head.appendChild(script);
    }
  }, [serialized]);
};

export default usePageMeta;
