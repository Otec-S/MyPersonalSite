import { describe, expect, it } from "vitest";
import { buildPosts, posts } from "./posts.data";

const URL = "https://www.linkedin.com/feed/update/urn:li:activity:1/";
const file = (title: string, date: string, original: boolean) =>
  `---\ntitle: ${title}\ndate: ${date}\nlinkedinUrl: ${URL}\noriginal: ${original}\n---\n\nText`;

describe("buildPosts", () => {
  it("groups files by folder and sorts posts newest first", () => {
    const result = buildPosts({
      "/content/posts/2026-09-22-old/ru.md": file("Старый", "2026-09-22", true),
      "/content/posts/2026-09-22-old/en.md": file("Old", "2026-09-22", false),
      "/content/posts/2026-12-15-new/en.md": file("New", "2026-12-15", true),
      "/content/posts/2026-12-15-new/ru.md": file("Новый", "2026-12-15", false),
    });
    expect(result.map((post) => post.slug)).toEqual(["2026-12-15-new", "2026-09-22-old"]);
    expect(result[0].originalLang).toBe("en");
    expect(result[1].versions.ru.title).toBe("Старый");
  });

  it("ignores files that are not ru.md or en.md", () => {
    const result = buildPosts({
      "/content/posts/2026-09-22-old/ru.md": file("Старый", "2026-09-22", true),
      "/content/posts/2026-09-22-old/en.md": file("Old", "2026-09-22", false),
      "/content/posts/2026-09-22-old/notes.md": "anything",
      "/content/posts/_template/ru.md": "anything",
    });
    expect(result).toHaveLength(1);
  });

  it("fails loudly on an invalid post", () => {
    expect(() =>
      buildPosts({ "/content/posts/2026-09-22-old/ru.md": file("Старый", "2026-09-22", true) })
    ).toThrow(/missing en.md/);
  });
});

describe("site content", () => {
  it("has only valid posts, newest first, each in both languages", () => {
    expect(posts.length).toBeGreaterThan(0);
    const dates = posts.map((post) => post.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const post of posts) {
      expect(post.versions.ru.body.length).toBeGreaterThan(0);
      expect(post.versions.en.body.length).toBeGreaterThan(0);
    }
  });

  it("uses a sentence from the post itself as its title, like LinkedIn", () => {
    for (const post of posts) {
      for (const version of Object.values(post.versions)) {
        expect(version.body.replace(/\s+/g, " ")).toContain(version.title);
      }
    }
  });

  it("has unique slugs", () => {
    const slugs = posts.map((post) => post.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
