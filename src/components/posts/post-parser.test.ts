import { describe, expect, it } from "vitest";
import {
  buildPost,
  linkify,
  makeExcerpt,
  stripLeadingTitle,
  textAfterTitle,
  parseFrontmatter,
  parsePostFile,
  toParagraphs,
  type PostVersion,
} from "./post-parser";

const URL = "https://www.linkedin.com/feed/update/urn:li:activity:7538464845373984768/";

const file = (fields: Record<string, string>, body = "Hello") =>
  `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n")}\n---\n\n${body}\n`;

const ruFields = {
  title: "Заголовок: с двоеточием",
  date: "2026-12-15",
  linkedinUrl: URL,
  original: "true",
};

describe("parseFrontmatter", () => {
  it("splits key/value header from body, keeping colons in values", () => {
    const { data, body } = parseFrontmatter(file(ruFields, "Line 1\n\nLine 2"));
    expect(data.title).toBe("Заголовок: с двоеточием");
    expect(data.linkedinUrl).toBe(URL);
    expect(body).toBe("Line 1\n\nLine 2");
  });

  it("handles Windows line endings", () => {
    const { data, body } = parseFrontmatter(file(ruFields, "Text").replace(/\n/g, "\r\n"));
    expect(data.date).toBe("2026-12-15");
    expect(body).toBe("Text");
  });

  it("throws when the file has no frontmatter", () => {
    expect(() => parseFrontmatter("just text")).toThrow(/frontmatter/);
  });
});

describe("parsePostFile", () => {
  it("returns a typed version", () => {
    const version = parsePostFile(file(ruFields, "Body"), "ru", "a/ru.md");
    expect(version).toEqual({
      lang: "ru",
      title: "Заголовок: с двоеточием",
      date: "2026-12-15",
      linkedinUrl: URL,
      original: true,
      body: "Body",
    });
  });

  it("treats a missing original flag as false", () => {
    const { original, ...rest } = ruFields;
    void original;
    expect(parsePostFile(file(rest), "en", "a/en.md").original).toBe(false);
  });

  it.each([
    ["title", { ...ruFields, title: "" }],
    ["date", { ...ruFields, date: "15.12.2026" }],
    ["linkedinUrl", { ...ruFields, linkedinUrl: "https://example.com/post" }],
  ])("rejects an invalid %s with the file name in the error", (field, fields) => {
    expect(() => parsePostFile(file(fields), "ru", "a/ru.md")).toThrow(
      new RegExp(`a/ru.md.*${field}`)
    );
  });

  it("rejects an empty body", () => {
    expect(() => parsePostFile(file(ruFields, "   "), "ru", "a/ru.md")).toThrow(/body/);
  });
});

describe("toParagraphs", () => {
  it("splits on blank lines and keeps single line breaks", () => {
    expect(toParagraphs("a\nb\n\n\nc\n  \nd")).toEqual([["a", "b"], ["c"], ["d"]]);
  });
});

describe("linkify", () => {
  it("turns http(s) URLs into link segments and strips trailing punctuation", () => {
    expect(linkify("See https://llmspeed.dev/, then http://a.b/c.")).toEqual([
      { type: "text", value: "See " },
      { type: "link", href: "https://llmspeed.dev/", value: "https://llmspeed.dev/" },
      { type: "text", value: ", then " },
      { type: "link", href: "http://a.b/c", value: "http://a.b/c" },
      { type: "text", value: "." },
    ]);
  });

  it("returns plain text untouched", () => {
    expect(linkify("#AI #LLM")).toEqual([{ type: "text", value: "#AI #LLM" }]);
  });
});

describe("stripLeadingTitle", () => {
  it("drops the title when the text starts with it", () => {
    expect(stripLeadingTitle("Title line?\n\nNext paragraph", "Title line?")).toBe("Next paragraph");
  });

  it("keeps the rest of a first line that holds more than the title", () => {
    expect(stripLeadingTitle("Short one. And more.\nLine 2", "Short one.")).toBe("And more.\nLine 2");
  });

  it("leaves the text alone when it doesn't start with the title", () => {
    expect(stripLeadingTitle("Hi everyone!\n\nTitle line", "Title line")).toBe(
      "Hi everyone!\n\nTitle line"
    );
  });
});

describe("textAfterTitle", () => {
  it("skips a greeting and the title so a card doesn't repeat its heading", () => {
    expect(textAfterTitle("Hi everyone!\n\nTitle line.\nRest of it", "Title line.")).toBe("Rest of it");
  });

  it("falls back to the whole text when the title isn't near the start", () => {
    const body = `${"word ".repeat(80)}Title line. Rest`;
    expect(textAfterTitle(body, "Title line.")).toBe(body);
  });
});

describe("makeExcerpt", () => {
  it("joins lines and cuts at a word boundary with an ellipsis", () => {
    expect(makeExcerpt("One two\n\nthree four five", 14)).toBe("One two three…");
  });

  it("keeps short text whole", () => {
    expect(makeExcerpt("Short text", 50)).toBe("Short text");
  });
});

describe("buildPost", () => {
  const version = (overrides: Partial<PostVersion>): PostVersion => ({
    lang: "ru",
    title: "T",
    date: "2026-12-15",
    linkedinUrl: URL,
    original: true,
    body: "B",
    ...overrides,
  });
  const ru = version({});
  const en = version({ lang: "en", original: false });

  it("builds a post with both versions and the original language", () => {
    const post = buildPost("2026-12-15-agentic-factory", [en, ru]);
    expect(post.slug).toBe("2026-12-15-agentic-factory");
    expect(post.date).toBe("2026-12-15");
    expect(post.originalLang).toBe("ru");
    expect(post.versions.en).toBe(en);
    expect(post.versions.ru).toBe(ru);
  });

  it("requires both languages", () => {
    expect(() => buildPost("2026-12-15-x", [ru])).toThrow(/2026-12-15-x.*en/);
  });

  it("requires the same date and LinkedIn URL in both files", () => {
    expect(() => buildPost("2026-12-15-x", [ru, { ...en, date: "2026-12-16" }])).toThrow(/date/);
    expect(() =>
      buildPost("2026-12-15-x", [ru, { ...en, linkedinUrl: URL.replace("753", "754") }])
    ).toThrow(/linkedinUrl/);
  });

  it("requires exactly one original", () => {
    expect(() => buildPost("2026-12-15-x", [ru, { ...en, original: true }])).toThrow(/original/);
    expect(() => buildPost("2026-12-15-x", [{ ...ru, original: false }, en])).toThrow(/original/);
  });

  it("requires a slug that starts with the post date", () => {
    expect(() => buildPost("Agentic Factory", [ru, en])).toThrow(/slug/);
    expect(() => buildPost("2026-12-14-x", [ru, en])).toThrow(/slug/);
  });
});
