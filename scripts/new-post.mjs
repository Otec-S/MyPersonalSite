// Creates the folder and both language files for a new LinkedIn post:
//   node scripts/new-post.mjs --url <linkedin post url> --slug "short title" [--lang ru|en]
// Title and text are left empty on purpose: the tests fail until they are
// filled in, so a half-done post can't be published by accident.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LANGS = ["ru", "en"];
const DEFAULT_TIME_ZONE = "Asia/Samarkand";

const CYRILLIC = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i",
  й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y",
  ь: "", э: "e", ю: "yu", я: "ya",
};

// LinkedIn post ids are snowflake-like: the top bits are a millisecond
// timestamp of when the post was created.
export function dateFromLinkedInUrl(url, timeZone = DEFAULT_TIME_ZONE) {
  const id = /(?:activity|share|ugcPost)(?::|%3A|-)(\d{15,25})/i.exec(url)?.[1];
  if (!id) {
    throw new Error(`Can't find a post id in ${url}`);
  }
  const created = new Date(Number(BigInt(id) >> 22n));
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(created);
}

export function slugify(text) {
  return text
    .toLowerCase()
    .split("")
    .map((char) => CYRILLIC[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildPostFile({ title, date, linkedinUrl, original, body }) {
  const lines = ["---", `title: ${title}`, `date: ${date}`, `linkedinUrl: ${linkedinUrl}`];
  if (original) lines.push("original: true");
  lines.push("---", "", body, "");
  return lines.join("\n");
}

export function createPost({ contentDir, url, slug, originalLang, timeZone = DEFAULT_TIME_ZONE }) {
  if (!LANGS.includes(originalLang)) {
    throw new Error(`--lang must be one of ${LANGS.join(", ")}`);
  }
  const date = dateFromLinkedInUrl(url, timeZone);
  const folder = path.join(contentDir, `${date}-${slugify(slug)}`);
  if (existsSync(folder)) {
    throw new Error(`${folder} already exists`);
  }

  mkdirSync(folder, { recursive: true });
  for (const lang of LANGS) {
    writeFileSync(
      path.join(folder, `${lang}.md`),
      buildPostFile({ title: "", date, linkedinUrl: url, original: lang === originalLang, body: "" })
    );
  }
  return folder;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    args[argv[i].replace(/^--/, "")] = argv[i + 1];
  }
  return args;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url, slug, lang = "ru", tz } = parseArgs(process.argv.slice(2));
  if (!url || !slug) {
    console.error('Usage: node scripts/new-post.mjs --url <linkedin post url> --slug "short title" [--lang ru|en]');
    process.exit(1);
  }
  const contentDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/content/posts");
  const folder = createPost({ contentDir, url, slug, originalLang: lang, timeZone: tz });
  console.log(`Created ${path.relative(process.cwd(), folder)}/ru.md and en.md`);
}
