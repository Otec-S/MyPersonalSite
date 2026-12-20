import { describe, expect, it, beforeEach } from "vitest";
import { act, render } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "../../../test/i18n";
import PostPage from "@components/post-page/post-page";
import usePageMeta from "./usePageMeta";

const SITE = import.meta.env.VITE_SITE_URL;
const SLUG = "2026-12-01-telegram-bot-security";

const head = (selector: string) => document.head.querySelector(selector);

describe("post page meta tags", () => {
  beforeEach(async () => {
    document.head.innerHTML = `
      <title>Sergey Grigorash</title>
      <meta name="description" content="home" />
      <meta property="og:title" content="home" />
      <meta property="og:description" content="home" />
      <meta property="og:url" content="${SITE}en/" />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="en_US" />
      <link rel="canonical" href="${SITE}en/" />
      <link rel="alternate" hreflang="en" href="${SITE}en/" />
      <link rel="alternate" hreflang="ru" href="${SITE}ru/" />
      <link rel="alternate" hreflang="x-default" href="${SITE}en/" />`;
    await i18n.changeLanguage("en");
  });

  const renderPage = () =>
    render(
      <I18nextProvider i18n={i18n}>
        <PostPage slug={SLUG} />
      </I18nextProvider>
    );

  it("sets title, description, canonical and Open Graph tags for the post", () => {
    renderPage();
    const url = `${SITE}en/posts/${SLUG}/`;
    expect(document.title).toBe(
      "My Telegram bot on a VPS was minutes away from losing my account. — Sergey Grigorash"
    );
    expect(head('meta[name="description"]')?.getAttribute("content")).toMatch(
      /^I didn't learn this from a hacker, but from Opus 5.5/
    );
    expect(head('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "My Telegram bot on a VPS was minutes away from losing my account."
    );
    expect(head('link[rel="canonical"]')).toHaveAttribute("href", url);
    expect(head('meta[property="og:url"]')).toHaveAttribute("content", url);
    expect(head('meta[property="og:type"]')).toHaveAttribute("content", "article");
    expect(head('meta[property="og:locale"]')).toHaveAttribute("content", "en_US");
  });

  it("points hreflang alternates at both language versions of the post", () => {
    renderPage();
    expect(head('link[hreflang="ru"]')).toHaveAttribute("href", `${SITE}ru/posts/${SLUG}/`);
    expect(head('link[hreflang="en"]')).toHaveAttribute("href", `${SITE}en/posts/${SLUG}/`);
    expect(head('link[hreflang="x-default"]')).toHaveAttribute(
      "href",
      `${SITE}en/posts/${SLUG}/`
    );
  });

  it("adds BlogPosting structured data", () => {
    renderPage();
    const script = head('script[type="application/ld+json"][data-page="post"]');
    const data = JSON.parse(script!.textContent!);
    expect(data).toMatchObject({
      "@type": "BlogPosting",
      headline: "My Telegram bot on a VPS was minutes away from losing my account.",
      datePublished: "2026-12-01",
      inLanguage: "en",
      url: `${SITE}en/posts/${SLUG}/`,
      author: { "@type": "Person", name: "Sergey Grigorash" },
      sameAs: "https://www.linkedin.com/feed/update/urn:li:activity:7533419042565660672/",
    });
  });

  it("follows a language switch", async () => {
    renderPage();
    await act(async () => {
      await i18n.changeLanguage("ru");
    });
    expect(head('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}ru/posts/${SLUG}/`);
    expect(head('meta[property="og:locale"]')).toHaveAttribute("content", "ru_RU");
  });

  it("escapes < in JSON-LD so prerendered HTML cannot break out of the script tag", () => {
    const Probe = () => {
      usePageMeta({
        title: "Security notes",
        description: "Escaping </script> in JSON-LD",
        url: `${SITE}en/posts/test/`,
        locale: "en_US",
        type: "article",
        jsonLd: {
          "@type": "BlogPosting",
          headline: "Why </script><script> matters",
        },
      });
      return null;
    };

    render(<Probe />);
    const raw = head('script[type="application/ld+json"][data-page="post"]')!.textContent!;
    expect(raw).not.toContain("<");
    expect(JSON.parse(raw)).toEqual({
      "@type": "BlogPosting",
      headline: "Why </script><script> matters",
    });
  });
});
