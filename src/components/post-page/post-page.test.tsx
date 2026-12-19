import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "../../test/i18n";
import PostPage from "./post-page";

const BASE = import.meta.env.BASE_URL;
const SLUG = "2026-10-20-sphinx-and-llmspeed";

const renderPage = (slug = SLUG) =>
  render(
    <I18nextProvider i18n={i18n}>
      <PostPage slug={slug} />
    </I18nextProvider>
  );

describe("PostPage", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("ru");
  });

  it("shows the post title, date and full text in the current language", () => {
    renderPage();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Вы сами-то поняли, что написали? 😊",
      })
    ).toBeInTheDocument();
    expect(screen.getByText("20 октября 2026 г.")).toBeInTheDocument();
    expect(screen.getByText(/Круть!/)).toBeInTheDocument();
  });

  it("doesn't repeat the title as the first line of the text", () => {
    renderPage();
    expect(screen.getAllByText(/Вы сами-то поняли/)).toHaveLength(1);
  });

  it("turns URLs in the text into safe external links", () => {
    renderPage();
    const link = screen.getByRole("link", { name: "https://llmspeed.dev/" });
    expect(link).toHaveAttribute("href", "https://llmspeed.dev/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer noopener");
  });

  it("links to the original post on LinkedIn and back home", () => {
    renderPage();
    expect(screen.getByRole("link", { name: /Оригинал в LinkedIn/ })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/feed/update/urn:li:activity:7518171183767515136/"
    );
    expect(screen.getByRole("link", { name: /На главную/ })).toHaveAttribute(
      "href",
      `${BASE}ru/#posts`
    );
  });

  it("marks only the translated version", async () => {
    const { unmount } = renderPage();
    expect(screen.queryByText("Перевод с русского")).not.toBeInTheDocument();
    unmount();

    await i18n.changeLanguage("en");
    renderPage();
    expect(screen.getByText("Translated from Russian")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Do you actually understand what you just wrote? 😊" })
    ).toBeInTheDocument();
  });

  it("shows a not-found message for an unknown slug", () => {
    renderPage("2026-01-01-missing");
    expect(screen.getByRole("heading", { level: 1, name: "Пост не найден" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /На главную/ })).toHaveAttribute("href", `${BASE}ru/`);
  });
});
