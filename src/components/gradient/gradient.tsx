import { useEffect, useRef } from "react";
import styles from "./gradient.module.css";

const DEFAULT_X = 0;
const DEFAULT_Y = 401;

function Gradient() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let frameId: number | undefined;
    let pendingX = DEFAULT_X;
    let pendingY = DEFAULT_Y;

    const applyPosition = (x: number, y: number) => {
      node.style.setProperty("--mouse-x", `${x}px`);
      node.style.setProperty("--mouse-y", `${y}px`);
    };

    const scheduleUpdate = (x: number, y: number) => {
      pendingX = x;
      pendingY = y;
      if (frameId !== undefined) return;
      frameId = requestAnimationFrame(() => {
        frameId = undefined;
        applyPosition(pendingX, pendingY);
      });
    };

    const updateCursorPosition = (e: MouseEvent) => {
      if (window.innerWidth >= 1000) {
        scheduleUpdate(e.clientX, e.clientY);
      }
    };

    const handleResize = () => {
      if (window.innerWidth < 1000) {
        if (frameId !== undefined) {
          cancelAnimationFrame(frameId);
          frameId = undefined;
        }
        applyPosition(DEFAULT_X, DEFAULT_Y);
      }
    };

    window.addEventListener("mousemove", updateCursorPosition, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      if (frameId !== undefined) {
        cancelAnimationFrame(frameId);
      }
      window.removeEventListener("mousemove", updateCursorPosition);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <div ref={ref} className={styles.gradient} aria-hidden="true" />;
}

export default Gradient;
