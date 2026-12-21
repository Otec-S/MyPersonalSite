import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import i18n from "../../test/i18n";
import CollapsibleSection from "./collapsible-section";

const renderSection = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <CollapsibleSection id="posts" title="Posts" ariaLabel="LinkedIn posts">
        <p>Section body</p>
      </CollapsibleSection>
    </I18nextProvider>
  );

describe("CollapsibleSection", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  afterEach(() => {
    window.location.hash = "";
  });

  it("renders the title and starts collapsed", () => {
    renderSection();
    expect(screen.getByRole("heading", { level: 2, name: "Posts" })).toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "Expand section: Posts" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps the body in the DOM so crawlers still see it", () => {
    renderSection();
    expect(screen.getByText("Section body")).toBeInTheDocument();
  });

  it("links the toggle to the body it controls", () => {
    renderSection();
    const toggle = screen.getByRole("button", { name: "Expand section: Posts" });
    const body = document.getElementById(toggle.getAttribute("aria-controls")!);
    expect(body).toContainElement(screen.getByText("Section body"));
    expect(body).toHaveAttribute("data-expanded", "false");
  });

  it("expands and collapses on click", () => {
    renderSection();
    fireEvent.click(screen.getByRole("button", { name: "Expand section: Posts" }));
    const toggle = screen.getByRole("button", { name: "Collapse section: Posts" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(toggle.getAttribute("aria-controls")!)).toHaveAttribute(
      "data-expanded",
      "true"
    );

    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Expand section: Posts" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("starts expanded when the URL hash points at the section", () => {
    window.location.hash = "#posts";
    renderSection();
    expect(screen.getByRole("button", { name: "Collapse section: Posts" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
  });

  it("expands when the hash changes to the section later", () => {
    renderSection();
    window.location.hash = "#posts";
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(screen.getByRole("button", { name: "Collapse section: Posts" })).toBeInTheDocument();
  });
});
