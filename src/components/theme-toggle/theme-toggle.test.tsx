import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "../../test/i18n";
import ThemeToggle from "./theme-toggle";

const renderToggle = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <ThemeToggle />
    </I18nextProvider>
  );

describe("ThemeToggle", () => {
  const originalMatchMedia = window.matchMedia;

  const mockSystemLight = (isLight: boolean) => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-color-scheme: light)" ? isLight : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  };

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.head.innerHTML = '<meta name="theme-color" content="#0f172a" />';
    window.matchMedia = originalMatchMedia;
    await i18n.changeLanguage("en");
  });

  it("restores the saved theme from localStorage across page loads", () => {
    localStorage.setItem("theme", "light");
    mockSystemLight(false);

    renderToggle();

    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#f8fafc"
    );
    expect(screen.getByRole("button", { name: "Switch to dark theme" })).toBeInTheDocument();
  });

  it("defaults to dark even when the system prefers light if the user has not chosen a theme", () => {
    mockSystemLight(true);

    renderToggle();

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#0f172a"
    );
  });

  it("persists the toggled theme to localStorage", () => {
    mockSystemLight(false);

    renderToggle();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    fireEvent.click(screen.getByRole("button", { name: "Switch to light theme" }));

    expect(localStorage.getItem("theme")).toBe("light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#f8fafc"
    );
  });
});
