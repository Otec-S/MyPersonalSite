import { describe, expect, it } from "vitest";
import { buildSitemap } from "./sitemap.mjs";

const SITE = "https://sergeygrigorash.com/";

describe("buildSitemap", () => {
  const xml = buildSitemap(SITE, [{ slug: "2026-12-15-agentic-factory", date: "2026-12-15" }]);

  it("lists the home page and each post in both languages", () => {
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(locs).toEqual([
      `${SITE}en/`,
      `${SITE}ru/`,
      `${SITE}en/posts/2026-12-15-agentic-factory/`,
      `${SITE}ru/posts/2026-12-15-agentic-factory/`,
    ]);
  });

  it("adds hreflang alternates and the post date", () => {
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="ru" href="${SITE}ru/posts/2026-12-15-agentic-factory/" />`
    );
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}en/posts/2026-12-15-agentic-factory/" />`
    );
    expect(xml).toContain("<lastmod>2026-12-15</lastmod>");
  });

  it("is a well-formed urlset document", () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(xml.trim().endsWith("</urlset>")).toBe(true);
  });

  it("escapes XML special characters in URLs and dates", () => {
    const escaped = buildSitemap("https://example.com/?a=1&b=2/", [
      { slug: `post"<'test>`, date: "2026-12-15&1" },
    ]);
    expect(escaped).toContain("<loc>https://example.com/?a=1&amp;b=2/en/</loc>");
    expect(escaped).toContain(
      `href="https://example.com/?a=1&amp;b=2/en/posts/post&quot;&lt;&apos;test&gt;/"`
    );
    expect(escaped).toContain("<lastmod>2026-12-15&amp;1</lastmod>");
  });
});
