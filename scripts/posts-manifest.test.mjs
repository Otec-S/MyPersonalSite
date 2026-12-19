import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listPosts } from "./posts-manifest.mjs";

const contentDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/content/posts");

const post = (dir, slug, date) => {
  mkdirSync(path.join(dir, slug));
  for (const lang of ["ru", "en"]) {
    writeFileSync(path.join(dir, slug, `${lang}.md`), `---\ntitle: T\ndate: ${date}\n---\n\nText`);
  }
};

describe("listPosts", () => {
  it("lists post folders with their dates, newest first, skipping templates", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "posts-"));
    post(dir, "2026-09-22-old", "2026-09-22");
    post(dir, "2026-12-15-new", "2026-12-15");
    mkdirSync(path.join(dir, "_template"));
    expect(listPosts(dir)).toEqual([
      { slug: "2026-12-15-new", date: "2026-12-15" },
      { slug: "2026-09-22-old", date: "2026-09-22" },
    ]);
  });

  it("finds the real site posts", () => {
    const posts = listPosts(contentDir);
    expect(posts.length).toBeGreaterThan(0);
    expect(posts[0].slug).toMatch(/^\d{4}-\d{2}-\d{2}-/);
  });
});
