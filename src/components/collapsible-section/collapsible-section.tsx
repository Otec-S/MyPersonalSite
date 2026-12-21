import { FC, ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown } from "@assets/icons";
import styles from "./collapsible-section.module.css";

interface Props {
  id: string;
  title: string;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}

const isTargetedByHash = (id: string) => window.location.hash === `#${id}`;

// Below 1000px the section starts collapsed and the title bar gets a toggle.
// The body always stays in the DOM (CSS hides it), so the prerendered page and
// crawlers still see the whole content.
const CollapsibleSection: FC<Props> = ({ id, title, ariaLabel, className, children }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(() => isTargetedByHash(id));
  const scrollAfterExpand = useRef(isTargetedByHash(id));
  const bodyId = `${id}-content`;

  useEffect(() => {
    const handleHashChange = () => {
      if (isTargetedByHash(id)) {
        scrollAfterExpand.current = true;
        setExpanded(true);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [id]);

  // The browser scrolled to the anchor while the body was still hidden, so scroll again.
  useEffect(() => {
    if (expanded && scrollAfterExpand.current) {
      scrollAfterExpand.current = false;
      document.getElementById(id)?.scrollIntoView?.();
    }
  }, [expanded, id]);

  return (
    <section
      id={id}
      className={[styles.section, className].filter(Boolean).join(" ")}
      data-expanded={expanded}
      aria-label={ariaLabel}
    >
      <div className={styles.titleWrapper} data-expanded={expanded}>
        <h2 className={styles.title}>{title}</h2>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={expanded}
          aria-controls={bodyId}
          aria-label={t(expanded ? "sections.collapse" : "sections.expand", { title })}
          onClick={() => setExpanded((value) => !value)}
        >
          <span className={styles.chevron}>
            <ChevronDown />
          </span>
        </button>
      </div>
      <div id={bodyId} className={styles.body} data-expanded={expanded}>
        {children}
      </div>
    </section>
  );
};

export default CollapsibleSection;
