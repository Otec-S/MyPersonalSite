import { buildPost, parsePostFile, POST_LANGS, type Lang, type Post, type PostVersion } from "./post-parser";

// Each post lives in src/content/posts/<YYYY-MM-DD-slug>/ with ru.md and en.md.
const postFiles = import.meta.glob("../../content/posts/*/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const FILE_RE = /\/posts\/([^/]+)\/(ru|en)\.md$/;

export const buildPosts = (files: Record<string, string>): Post[] => {
  const versionsBySlug = new Map<string, PostVersion[]>();

  for (const [path, raw] of Object.entries(files)) {
    const match = FILE_RE.exec(path);
    if (!match || match[1].startsWith("_")) continue;
    const [, slug, lang] = match;
    const version = parsePostFile(raw, lang as Lang, path);
    versionsBySlug.set(slug, [...(versionsBySlug.get(slug) ?? []), version]);
  }

  return [...versionsBySlug.entries()]
    .map(([slug, versions]) => buildPost(slug, versions))
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
};

export const posts: Post[] = buildPosts(postFiles);

export const getPost = (slug: string): Post | undefined =>
  posts.find((post) => post.slug === slug);

export const toPostLang = (lng: string | undefined): Lang =>
  POST_LANGS.includes(lng as Lang) ? (lng as Lang) : "en";
