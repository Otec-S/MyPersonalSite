// Lists the post pages to prerender and put in the sitemap. Full validation
// happens in the app (src/components/posts/post-parser.ts) and its tests;
// here we only need each post's slug and date.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

export function listPosts(contentDir) {
  return readdirSync(contentDir)
    .filter((name) => !name.startsWith("_") && statSync(path.join(contentDir, name)).isDirectory())
    .map((slug) => {
      const raw = readFileSync(path.join(contentDir, slug, "ru.md"), "utf-8");
      const date = /^date:\s*(\S+)/m.exec(raw)?.[1];
      if (!date) throw new Error(`${slug}/ru.md: missing date`);
      return { slug, date };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
}
