import { describe, expect, it, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "./test/i18n";
import App from "./App";

const BASE = import.meta.env.BASE_URL;

const renderAt = (path: string) => {
  window.history.replaceState(null, "", path);
  return render(
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  );
};

describe("App routing", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("renders the home page with the posts section", () => {
    renderAt(`${BASE}en/`);
    expect(screen.getByRole("region", { name: "LinkedIn posts" })).toBeInTheDocument();
  });

  it("renders a post page by its URL", () => {
    renderAt(`${BASE}en/posts/2026-12-15-agentic-factory/`);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Who needs your agentic factory when a good model can write an app from a single prompt?",
      })
    ).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "LinkedIn posts" })).not.toBeInTheDocument();
  });

  it("renders not found for unknown pages", () => {
    renderAt(`${BASE}en/nothing-here/`);
    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" })
    ).toBeInTheDocument();
  });
});
