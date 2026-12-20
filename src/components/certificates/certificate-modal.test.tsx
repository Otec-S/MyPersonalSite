import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { useState } from "react";
import i18n from "../../test/i18n";
import CertificateModal from "./certificate-modal";

const SAMPLE_CERT = {
  id: "claude-101",
  title: "Claude 101",
  url: "/assets/claude-101.webp",
};

describe("CertificateModal focus management", () => {
  it("moves focus into the dialog on open, traps Tab, and restores focus on close", () => {
    vi.useFakeTimers();

    const Harness = () => {
      const [open, setOpen] = useState(false);
      return (
        <I18nextProvider i18n={i18n}>
          <button type="button" onClick={() => setOpen(true)}>
            Open certificate
          </button>
          {open && <CertificateModal certificate={SAMPLE_CERT} onClose={() => setOpen(false)} />}
        </I18nextProvider>
      );
    };

    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Open certificate" });
    trigger.focus();
    fireEvent.click(trigger);

    const closeBtn = screen.getByRole("button", { name: "Close" });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.click(closeBtn);
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(trigger);

    vi.useRealTimers();
  });
});
