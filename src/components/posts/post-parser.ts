export type Lang = "ru" | "en";

export const POST_LANGS: Lang[] = ["ru", "en"];

export interface PostVersion {
  lang: Lang;
  title: string;
  date: string;
  linkedinUrl: string;
  original: boolean;
  body: string;
}

export interface Post {
  slug: string;
  date: string;
  linkedinUrl: string;
  originalLang: Lang;
  versions: Record<Lang, PostVersion>;
}

export type Segment =
  | { type: "text"; value: string }
  | { type: "link"; href: string; value: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const LINKEDIN_RE = /^https:\/\/www\.linkedin\.com\/(feed\/update|posts)\/\S+$/;
const SLUG_RE = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/;
const URL_RE = /https?:\/\/[^\s<>"]+/g;
// Punctuation that usually ends a sentence rather than the URL itself.
const TRAILING_PUNCTUATION_RE = /[.,;:!?)»"']+$/;

export const parseFrontmatter = (
  raw: string
): { data: Record<string, string>; body: string } => {
  const text = raw.replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!match) {
    throw new Error("Post file must start with a frontmatter block (---)");
  }

  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    data[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  }

  return { data, body: match[2].trim() };
};

export const parsePostFile = (raw: string, lang: Lang, source: string): PostVersion => {
  const { data, body } = parseFrontmatter(raw);
  const fail = (field: string) => {
    throw new Error(`${source}: missing or invalid "${field}"`);
  };

  if (!data.title) fail("title");
  if (!DATE_RE.test(data.date ?? "") || Number.isNaN(Date.parse(data.date))) fail("date");
  if (!LINKEDIN_RE.test(data.linkedinUrl ?? "")) fail("linkedinUrl");
  if (!body) fail("body");

  return {
    lang,
    title: data.title,
    date: data.date,
    linkedinUrl: data.linkedinUrl,
    original: data.original === "true",
    body,
  };
};

export const toParagraphs = (body: string): string[][] =>
  body
    .split(/\n\s*\n/)
    .map((block) => block.split("\n").map((line) => line.trimEnd()))
    .map((lines) => lines.filter((line) => line.trim() !== ""))
    .filter((lines) => lines.length > 0);

export const linkify = (line: string): Segment[] => {
  const segments: Segment[] = [];
  let cursor = 0;

  for (const match of line.matchAll(URL_RE)) {
    const href = match[0].replace(TRAILING_PUNCTUATION_RE, "");
    const start = match.index ?? 0;
    if (start > cursor) {
      segments.push({ type: "text", value: line.slice(cursor, start) });
    }
    segments.push({ type: "link", href, value: href });
    cursor = start + href.length;
  }

  if (cursor < line.length) {
    segments.push({ type: "text", value: line.slice(cursor) });
  }
  return segments;
};

// LinkedIn posts have no separate title: the title is the first sentence,
// so it's shown once as the heading and dropped from the start of the text.
export const stripLeadingTitle = (body: string, title: string): string =>
  body.startsWith(title) ? body.slice(title.length).trimStart() : body;

// For a card: the text after the title, even when a short greeting like
// "Всем привет!" comes before it.
export const textAfterTitle = (body: string, title: string): string => {
  const index = body.indexOf(title);
  if (index === -1 || index > 200) return body;
  return body.slice(index + title.length).trim();
};

export const makeExcerpt = (body: string, maxLength = 200): string => {
  const text = body.replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;

  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed = (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, "");
  return `${trimmed}…`;
};

export const buildPost = (slug: string, versions: PostVersion[]): Post => {
  const byLang = Object.fromEntries(versions.map((version) => [version.lang, version]));
  const fail = (message: string) => {
    throw new Error(`Post "${slug}": ${message}`);
  };

  for (const lang of POST_LANGS) {
    if (!byLang[lang]) fail(`missing ${lang}.md`);
  }
  const { ru, en } = byLang as Record<Lang, PostVersion>;

  if (ru.date !== en.date) fail("date differs between ru.md and en.md");
  if (ru.linkedinUrl !== en.linkedinUrl) fail("linkedinUrl differs between ru.md and en.md");

  const originals = POST_LANGS.filter((lang) => byLang[lang].original);
  if (originals.length !== 1) fail("exactly one file must have original: true");

  if (!SLUG_RE.test(slug) || !slug.startsWith(ru.date)) {
    fail(`slug must look like ${ru.date}-short-title (lowercase latin, digits, dashes)`);
  }

  return {
    slug,
    date: ru.date,
    linkedinUrl: ru.linkedinUrl,
    originalLang: originals[0],
    versions: { ru, en },
  };
};
