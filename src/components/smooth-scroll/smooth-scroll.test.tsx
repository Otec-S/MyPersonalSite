import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import SmoothScroll from "./smooth-scroll";

describe("SmoothScroll", () => {
  const scrollToMock = vi.fn();

  beforeEach(() => {
    scrollToMock.mockReset();
    window.scrollTo = scrollToMock;
  });

  it("scrolls to the top without throwing when clicking href='#'", () => {
    render(
      <>
        <SmoothScroll />
        <a href="#">Back to top</a>
      </>
    );

    expect(() => fireEvent.click(screen.getByRole("link", { name: "Back to top" }))).not.toThrow();
    expect(scrollToMock).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("scrolls to target sections including dynamically mounted anchor links", () => {
    const Harness = () => {
      const [visible, setVisible] = useState(false);
      return (
        <>
          <SmoothScroll />
          <button type="button" onClick={() => setVisible(true)}>
            Show link
          </button>
          {visible && <a href="#about">About link</a>}
          <section id="about">About section</section>
        </>
      );
    };

    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Show link" }));
    fireEvent.click(screen.getByRole("link", { name: "About link" }));

    expect(scrollToMock).toHaveBeenCalledTimes(1);
    expect(scrollToMock).toHaveBeenCalledWith(
      expect.objectContaining({ behavior: "smooth", top: expect.any(Number) })
    );
  });
});
