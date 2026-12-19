import { describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildPostFile, createPost, dateFromLinkedInUrl, slugify } from "./new-post.mjs";

const URL = "https://www.linkedin.com/feed/update/urn:li:activity:7538464845373984768/";

describe("dateFromLinkedInUrl", () => {
  it("reads the publish date from the post id in the author's time zone", () => {
    expect(dateFromLinkedInUrl(URL, "Asia/Samarkand")).toBe("2026-12-15");
    expect(
      dateFromLinkedInUrl(
        "https://www.linkedin.com/feed/update/urn:li:activity:7533419042565660672/",
        "Asia/Samarkand"
      )
    ).toBe("2026-12-01");
  });

  it("understands share links and encoded URNs", () => {
    expect(
      dateFromLinkedInUrl(
        "https://www.linkedin.com/posts/sergey-grigorash_agentic-activity-7538464845373984768-AbCd",
        "Asia/Samarkand"
      )
    ).toBe("2026-12-15");
    expect(
      dateFromLinkedInUrl(
        "https://www.linkedin.com/feed/update/urn%3Ali%3Ashare%3A7538464845373984768",
        "UTC"
      )
    ).toBe("2026-12-15");
  });

  it("rejects links without a post id", () => {
    expect(() => dateFromLinkedInUrl("https://www.linkedin.com/in/someone/", "UTC")).toThrow(
      /post id/
    );
  });
});

describe("slugify", () => {
  it("makes a short latin slug, transliterating Russian", () => {
    expect(slugify("Agentic Factory!")).toBe("agentic-factory");
    expect(slugify("Агентная фабрика и Claude Code")).toBe("agentnaya-fabrika-i-claude-code");
  });
});

describe("buildPostFile", () => {
  it("writes frontmatter and body, marking only the original", () => {
    expect(
      buildPostFile({ title: "T", date: "2026-12-15", linkedinUrl: URL, original: true, body: "B" })
    ).toBe(`---\ntitle: T\ndate: 2026-12-15\nlinkedinUrl: ${URL}\noriginal: true\n---\n\nB\n`);
    expect(
      buildPostFile({ title: "T", date: "2026-12-15", linkedinUrl: URL, original: false, body: "B" })
    ).not.toContain("original:");
  });
});

describe("createPost", () => {
  it("creates both language files in a dated folder", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "posts-"));
    const folder = createPost({
      contentDir: dir,
      url: URL,
      slug: "Agentic factory",
      originalLang: "ru",
      timeZone: "Asia/Samarkand",
    });
    expect(path.basename(folder)).toBe("2026-12-15-agentic-factory");
    expect(readFileSync(path.join(folder, "ru.md"), "utf-8")).toContain("original: true");
    expect(readFileSync(path.join(folder, "en.md"), "utf-8")).not.toContain("original:");
    expect(existsSync(path.join(folder, "en.md"))).toBe(true);
  });

  it("refuses to overwrite an existing post", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "posts-"));
    const options = { contentDir: dir, url: URL, slug: "x", originalLang: "ru", timeZone: "UTC" };
    createPost(options);
    expect(() => createPost(options)).toThrow(/already exists/);
  });
});
