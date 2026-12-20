import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listPosts } from "../../scripts/posts-manifest.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, process.env.BUILD_OUT_DIR ?? "dist2");
const siteUrl = process.env.BUILD_SITE_URL ?? "https://sergeygrigorash.com/";
const contentDir = path.join(root, "src/content/posts");
const posts = listPosts(contentDir);
const LANGS = ["en", "ru"] as const;

const read = (...parts: string[]) => readFileSync(path.join(outDir, ...parts), "utf-8");
const titleOf = (slug: string, lang: string) =>
  /^title:\s*(.+)$/m.exec(readFileSync(path.join(contentDir, slug, `${lang}.md`), "utf-8"))![1];
// The first line can double as the title, so check the end of the text.
const lastLineOf = (slug: string, lang: string) =>
  readFileSync(path.join(contentDir, slug, `${lang}.md`), "utf-8")
    .split(/^---$/m)[2]
    .trim()
    .split("\n")
    .at(-1)!
    // Links are wrapped in <a>, so compare only the plain text part.
    .replace(/https?:\/\/\S+/g, "")
    .trim();
const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (html: string, pattern: RegExp) => pattern.exec(html)?.[1];

describe.each(posts)("post $slug", ({ slug }) => {
  it.each(LANGS)("is prerendered in %s with its text and meta tags", (lang) => {
    const file = path.join(lang, "posts", slug, "index.html");
    expect(existsSync(path.join(outDir, file))).toBe(true);

    const html = read(file);
    const url = `${siteUrl}${lang}/posts/${slug}/`;
    expect(html).toContain(escapeHtml(titleOf(slug, lang)));
    expect(html).toContain(escapeHtml(lastLineOf(slug, lang)));
    expect(attr(html, /<link rel="canonical" href="([^"]+)"/)).toBe(url);
    expect(attr(html, /<meta property="og:url" content="([^"]+)"/)).toBe(url);
    expect(attr(html, /<meta property="og:type" content="([^"]+)"/)).toBe("article");
    expect(html).toContain('"@type":"BlogPosting"');
    expect(html).toContain(`<html lang="${lang}"`);
    expect(html.match(/<!doctype html>/gi)).toHaveLength(1);
  });
});

describe("home pages", () => {
  it.each(LANGS)("list the posts in %s and keep the home canonical", (lang) => {
    const html = read(lang, "index.html");
    expect(html).toContain('id="posts"');
    expect(html).toContain(escapeHtml(titleOf(posts[0].slug, lang)));
    expect(attr(html, /<link rel="canonical" href="([^"]+)"/)).toBe(`${siteUrl}${lang}/`);
    expect(html).toContain("&gt;</span>5</div>");
    expect(html).not.toContain("&gt;</span>0</div>");
  });
});

describe("404 page", () => {
  it("exists and is not indexed", () => {
    const html = read("404.html");
    expect(html).toContain('<meta name="robots" content="noindex"');
  });
});

describe("sitemap.xml", () => {
  const xml = read("sitemap.xml");

  it("lists every post in both languages", () => {
    for (const { slug } of posts) {
      for (const lang of LANGS) {
        expect(xml).toContain(`<loc>${siteUrl}${lang}/posts/${slug}/</loc>`);
      }
    }
  });

  it("has no unresolved placeholders", () => {
    expect(xml).not.toContain("__SITE_URL__");
    expect(read("robots.txt")).toContain(`Sitemap: ${siteUrl}sitemap.xml`);
  });
});

describe("security headers (.htaccess)", () => {
  it("is emitted for the root build with CSP hash and standard security headers", () => {
    const htaccess = read(".htaccess");
    expect(htaccess).toContain("ErrorDocument 404 /404.html");
    expect(htaccess).toMatch(/script-src 'self' 'sha256-[A-Za-z0-9+/=]+' https:\/\/cloud\.umami\.is;/);
    expect(htaccess).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(htaccess).toContain('X-Content-Type-Options "nosniff"');
    expect(htaccess).toContain('X-Frame-Options "DENY"');
    expect(htaccess).toContain('Referrer-Policy "strict-origin-when-cross-origin"');
    expect(htaccess).toContain('Strict-Transport-Security "max-age=31536000; includeSubDomains"');
  });
});
