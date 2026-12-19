import { describe, expect, it } from "vitest";
import { buildPath, parseRoute, switchLanguagePath, toAbsoluteUrl } from "./routing";

describe.each(["/", "/MyPersonalSite/"])("with base %s", (base) => {
  it("parses the home page with and without a language", () => {
    expect(parseRoute(`${base}`, base)).toEqual({ lng: null, route: { page: "home" } });
    expect(parseRoute(`${base}ru/`, base)).toEqual({ lng: "ru", route: { page: "home" } });
    expect(parseRoute(`${base}en`, base)).toEqual({ lng: "en", route: { page: "home" } });
  });

  it("parses a post page", () => {
    expect(parseRoute(`${base}ru/posts/2026-12-15-agentic-factory/`, base)).toEqual({
      lng: "ru",
      route: { page: "post", slug: "2026-12-15-agentic-factory" },
    });
  });

  it("treats anything else as not found", () => {
    expect(parseRoute(`${base}ru/posts/`, base).route).toEqual({ page: "not-found" });
    expect(parseRoute(`${base}en/unknown/`, base).route).toEqual({ page: "not-found" });
    expect(parseRoute(`${base}404/`, base).route).toEqual({ page: "not-found" });
  });

  it("builds paths for every route", () => {
    expect(buildPath(base, "en", { page: "home" })).toBe(`${base}en/`);
    expect(buildPath(base, "ru", { page: "post", slug: "2026-12-15-x" })).toBe(
      `${base}ru/posts/2026-12-15-x/`
    );
  });

  it("switches the language and keeps the rest of the path", () => {
    expect(switchLanguagePath(`${base}ru/posts/2026-12-15-x/`, base, "en")).toBe(
      `${base}en/posts/2026-12-15-x/`
    );
    expect(switchLanguagePath(`${base}en/`, base, "ru")).toBe(`${base}ru/`);
    expect(switchLanguagePath(`${base}`, base, "ru")).toBe(`${base}ru/`);
  });
});

describe("toAbsoluteUrl", () => {
  it("joins a base-rooted path with a site URL that already includes the base", () => {
    expect(
      toAbsoluteUrl("/MyPersonalSite/en/posts/x/", "/MyPersonalSite/", "https://otec-s.github.io/MyPersonalSite/")
    ).toBe("https://otec-s.github.io/MyPersonalSite/en/posts/x/");
    expect(toAbsoluteUrl("/ru/", "/", "https://sergeygrigorash.com/")).toBe(
      "https://sergeygrigorash.com/ru/"
    );
  });
});
