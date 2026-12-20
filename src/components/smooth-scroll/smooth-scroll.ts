import { TOP_OFFSET } from "@components/shared/constants";
import { useEffect, useCallback, FC } from "react";

const SmoothScroll: FC = () => {
  const handleClick = useCallback((e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }

    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;

    if (href === "#") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    let id = href.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      // Keep raw id if percent-encoding is malformed.
    }

    const targetElement = document.getElementById(id);
    if (targetElement) {
      e.preventDefault();
      const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const topOffset = TOP_OFFSET * rootFontSize;
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - topOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  }, []);

  useEffect(() => {
    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, [handleClick]);

  return null;
};

export default SmoothScroll;
