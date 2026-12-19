import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "../../test/i18n";
import Navigation from "./navigation";

const BASE = import.meta.env.BASE_URL;

const renderNav = (isHome: boolean) =>
  render(
    <I18nextProvider i18n={i18n}>
      <Navigation isHome={isHome} />
    </I18nextProvider>
  );

describe("Navigation", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("has an in-page link to the posts section after private projects", () => {
    renderNav(true);
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs.indexOf("#posts")).toBe(hrefs.indexOf("#private-projects") + 1);
    expect(screen.getByRole("link", { name: "LINKEDIN POSTS" })).toBeInTheDocument();
  });

  it("links to home page sections when shown on another page", () => {
    renderNav(false);
    expect(screen.getByRole("link", { name: "LINKEDIN POSTS" })).toHaveAttribute(
      "href",
      `${BASE}en/#posts`
    );
    expect(screen.getByRole("link", { name: "ABOUT" })).toHaveAttribute(
      "href",
      `${BASE}en/#about`
    );
  });
});
