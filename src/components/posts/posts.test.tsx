import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "../../test/i18n";
import Posts from "./posts";
import { posts } from "./posts.data";

const renderPosts = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <Posts />
    </I18nextProvider>
  );

describe("Posts section", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("is an anchored section with a card per post, newest first", () => {
    renderPosts();
    const section = screen.getByRole("region", { name: "LinkedIn posts" });
    expect(section).toHaveAttribute("id", "posts");
    const titles = within(section)
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual(posts.map((post) => post.versions.en.title));
  });

  it("links each card to its post page in the current language", () => {
    renderPosts();
    const [first] = posts;
    const link = screen.getByRole("link", { name: first.versions.en.title });
    expect(link).toHaveAttribute(
      "href",
      `${import.meta.env.BASE_URL}en/posts/${first.slug}/`
    );
  });

  it("shows the date and a short excerpt", () => {
    renderPosts();
    const first = posts.find((post) => post.slug === "2026-12-15-agentic-factory")!;
    const card = screen.getByRole("link", { name: first.versions.en.title }).closest("article")!;
    expect(within(card).getByText("December 15, 2026")).toBeInTheDocument();
    // The title is the post's first sentence, so the excerpt starts after it.
    const excerpt = within(card).getByText(/^Colleagues from other companies ask me this/);
    expect(excerpt.textContent!.length).toBeLessThanOrEqual(201);
  });

  it("labels each card as a LinkedIn post, like pet project cards", () => {
    renderPosts();
    const first = posts.find((post) => post.slug === "2026-12-15-agentic-factory")!;
    const card = screen.getByRole("link", { name: first.versions.en.title }).closest("article")!;
    const label = within(card).getByText("LinkedIn post");
    expect(label.closest("header")).toContainElement(within(card).getByText("December 15, 2026"));
  });

  it("switches titles and links with the language", async () => {
    await i18n.changeLanguage("ru");
    renderPosts();
    const [first] = posts;
    expect(screen.getByRole("region", { name: "Посты в LinkedIn" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: first.versions.ru.title })).toHaveAttribute(
      "href",
      `${import.meta.env.BASE_URL}ru/posts/${first.slug}/`
    );
    expect(screen.getByText("15 декабря 2026 г.")).toBeInTheDocument();
    expect(screen.getAllByText("Пост в LinkedIn")).toHaveLength(posts.length);
  });
});
