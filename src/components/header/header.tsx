import { FC, useEffect, useState } from "react";
import styles from "./header.module.css";

import Navigation from "@components/navigation/navigation";
import SocialMedia from "@components/social-media/social-media";
import ThemeToggle from "@components/theme-toggle/theme-toggle";

import { useTranslation } from "react-i18next";
import { buildPath } from "@components/shared/routing";

const lngs = {
  en: { nativeName: "ENG" },
  ru: { nativeName: "RUS" },
};

interface Props {
  isHome?: boolean;
}

const Header: FC<Props> = ({ isHome = true }) => {
  const { t, i18n } = useTranslation();
  const [link, setLink] = useState<string>("#about");

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1000) {
        setLink("#");
      } else {
        setLink("#about");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Other pages have their own h1, so the name and subtitle are plain blocks there.
  const TitleTag = isHome ? "h1" : "p";
  const SubTitleTag = isHome ? "h2" : "p";
  const homePath = buildPath(import.meta.env.BASE_URL, i18n.resolvedLanguage ?? "en", {
    page: "home",
  });

  return (
    <header className={styles.header}>
      <div>
        <div className={styles.topBar}>
          <div>
            {(Object.keys(lngs) as Array<keyof typeof lngs>).map((lng, index) => (
              <span key={lng}>
                <button
                  className={
                    i18n.resolvedLanguage === lng
                      ? `${styles.lngButton} ${styles.lngButtonActive}`
                      : `${styles.lngButton}`
                  }
                  type="button"
                  onClick={() => i18n.changeLanguage(lng)}
                >
                  {lngs[lng].nativeName}
                </button>
                {index < Object.keys(lngs).length - 1 && (
                  <span className={styles.separator}> | </span>
                )}
              </span>
            ))}
          </div>
          <ThemeToggle />
        </div>
        <TitleTag className={styles.headerTitle}>
          <a href={isHome ? link : homePath} className={styles.headerTitleLink}>
            {t("header.my-name")}
          </a>
        </TitleTag>
        <SubTitleTag className={styles.headerSubTitle}>
          AI Driven Fullstack Engineer — React · TypeScript · Node.js
        </SubTitleTag>
        <p className={styles.text}>{t("header.slogan")}</p>
        <p className={styles.location}>{t("header.location")}</p>
        <Navigation isHome={isHome} />
      </div>
      <SocialMedia />
    </header>
  );
};

export default Header;
