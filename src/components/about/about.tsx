import { FC } from "react";
import styles from "./about.module.css";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "@components/collapsible-section/collapsible-section";

const About: FC = () => {
  const { t } = useTranslation();

  return (
    <CollapsibleSection
      id="about"
      className={styles.about}
      title={t("about.hiddentitle")}
      ariaLabel={t("about.hiddentitle")}
    >
      <p className={styles.text}>{t("about.intro")}</p>
      <p className={styles.text}>{t("about.epam")}</p>
      <p className={styles.text}>
        {t("about.start")}
        <a
          className={styles.link}
          href="https://en.wikipedia.org/wiki/ZX_Spectrum"
          target="_blank"
          rel="noreferrer noopener"
          aria-label="ZX Spectrum (opens in a new tab)"
        >
          {t("about.ZXSpectrum")}
        </a>
        {t("about.remember")}
      </p>
      <p className={styles.text}>{t("about.hobbies")}</p>
      <p className={styles.text}>{t("about.happy")}</p>
    </CollapsibleSection>
  );
};

export default About;
