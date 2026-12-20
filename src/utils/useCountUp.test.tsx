import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { useCountUp } from "./useCountUp";

const Probe = ({ target }: { target: number }) => {
  const { ref, value } = useCountUp(target);
  return (
    <div ref={ref} data-testid="counter">
      {value}
    </div>
  );
};

describe("useCountUp", () => {
  const originalMatchMedia = window.matchMedia;
  const originalIO = globalThis.IntersectionObserver;

  beforeEach(() => {
    window.matchMedia = originalMatchMedia;
    globalThis.IntersectionObserver = originalIO;
    vi.restoreAllMocks();
  });

  it("renders the target value on initial render when prefers-reduced-motion is active", () => {
    const valuesSeen: string[] = [];
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const SyncProbe = () => {
      const { ref, value } = useCountUp(15);
      valuesSeen.push(String(value));
      return <div ref={ref}>{value}</div>;
    };

    render(<SyncProbe />);
    expect(valuesSeen[0]).toBe("15");
  });

  it("cancels pending requestAnimationFrame when unmounted mid-animation", () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    let ioCallback: IntersectionObserverCallback | undefined;
    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        ioCallback = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    } as unknown as typeof IntersectionObserver;

    const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(42);
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");

    const { unmount } = render(<Probe target={5} />);
    expect(screen.getByTestId("counter")).toHaveTextContent("0");

    ioCallback!(
      [{ isIntersecting: true } as IntersectionObserverEntry],
      {} as IntersectionObserver
    );
    expect(rafSpy).toHaveBeenCalled();

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(42);
  });
});
