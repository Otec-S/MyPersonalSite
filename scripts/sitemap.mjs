// Builds sitemap.xml for the home page and every post, both languages.
const LANGS = ["en", "ru"];

function urlEntry(urls, lang, lastmod) {
  const alternates = LANGS.map(
    (alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${urls[alt]}" />`
  );
  alternates.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${urls.en}" />`);
  return [
    "  <url>",
    `    <loc>${urls[lang]}</loc>`,
    ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
    ...alternates,
    "  </url>",
  ].join("\n");
}

export function buildSitemap(siteUrl, posts) {
  const pages = [
    { urls: Object.fromEntries(LANGS.map((lang) => [lang, `${siteUrl}${lang}/`])) },
    ...posts.map((post) => ({
      lastmod: post.date,
      urls: Object.fromEntries(
        LANGS.map((lang) => [lang, `${siteUrl}${lang}/posts/${post.slug}/`])
      ),
    })),
  ];

  const entries = pages.flatMap((page) =>
    LANGS.map((lang) => urlEntry(page.urls, lang, page.lastmod))
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}
