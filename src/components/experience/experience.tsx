import { FC } from "react";
import Card from "@components/card/card";
import styles from "./experience.module.css";
import { ArrowLink } from "@assets/icons";
import { RESUME_LINKS } from "@components/shared/links";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "@components/collapsible-section/collapsible-section";

const Experience: FC = () => {
  const { t, i18n } = useTranslation();
  const currentLanguage = i18n.resolvedLanguage;
  const nbsp = "\u00A0";

  return (
    <CollapsibleSection
      id="experience"
      title={t("experience.experience")}
      ariaLabel={t("experience.ariaLabel")}
    >
      <ul className={styles.list}>
        <li className={styles.listItem}>
          <Card
            header={`${t("experience.july")}${nbsp}2025 - ${t("experience.now")}`}
            title="AI-Driven Software Engineer - EPAM SYSTEMS"
            description={
              <>
                <p className={styles.text}>{t("experience.epam-intro")}</p>
                <ul className={styles.bulletList}>
                  <li>{t("experience.epam-bullet-sdai")}</li>
                  <li>{t("experience.epam-bullet-rag")}</li>
                  <li>{t("experience.epam-bullet-ai-tools")}</li>
                  <li>{t("experience.epam-bullet-webinars")}</li>
                  <li>
                    {t("experience.epam-bullet-cms-start")}
                    <a
                      className={styles.link}
                      href="https://amcham.me"
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label="Site of AMCHAM (opens in a new tab)"
                    >
                      amcham.me
                    </a>
                    {t("experience.epam-bullet-cms-end")}
                  </li>
                </ul>
              </>
            }
            stack={[
              "Claude Code",
              "MCP",
              "CodeMie",
              "TypeScript",
              "React",
              "Python",
              "Node.js",
              "Next.js",
              "Payload CMS",
              "TanStack",
              "Tailwind",
              "SCSS",
            ]}
          />
        </li>
        <li className={styles.listItem}>
          <Card
            header={`${t("experience.january")}${nbsp}2025 - ${t("experience.july")}${nbsp}2025`}
            title="Fullstack Developer - ROCKET TECH SCHOOL"
            description={
              <>
                <a
                  className={styles.link}
                  href="https://www.rts.school/"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Site of RTS (opens in a new tab)"
                >
                  {t("experience.RTS")}
                </a>{" "}
                {t("experience.RTS-description")}{" "}
                {t("experience.my-RTS-role")}{" "}
                <a
                  className={styles.link}
                  href="https://space.rts.school/"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="RTS platform (opens in a new tab)"
                >
                  {t("experience.RTS-platform")}
                </a>{" "}
                {t("experience.RTS-my-experience")}{" "}
              </>
            }
            stack={[
              "TypeScript",
              "React",
              "RTK Query",
              "Next.js",
              "Nest.js",
              "i18next",
              "Less",
              "WebRTC",
              "Ant Design",
            ]}
          />
        </li>
        <li className={styles.listItem}>
          <Card
            header={`${t("experience.january")}${nbsp}2024 - ${t("experience.december")}${nbsp}2024`}
            title="Frontend Developer - VILISOV COMPANY"
            description={
              <>
                {t("experience.Vilisov")}{" "}
                <a
                  className={styles.link}
                  href="https://easyqr.online/"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Site of Easy QR (opens in a new tab)"
                >
                  EasyQR
                </a>{" "}
                {t("experience.EQ-customers")}{" "}
                <span className={styles.link}>
                  EasyAnalytics {t("experience.frozen")}
                </span>{" "}
                {t("experience.customers")}{" "}
                <a
                  className={styles.link}
                  href="https://uzum.uz/ru"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Site of Uzum (opens in a new tab)"
                >
                  Uzum
                </a>{" "}
                {t("experience.my-EA-role")}
              </>
            }
            stack={[
              "TypeScript",
              "React",
              "Redux",
              "Ant Design",
              "Recharts",
              "Jest",
              "React Router",
              "i18next",
              "Docker",
            ]}
          />
        </li>
        <li className={styles.listItem}>
          <Card
            header={`${t("experience.august")}${nbsp}2024 - ${t("experience.october")}${nbsp}2024`}
            title="Frontend Developer - BurnCode"
            description={
              <>
                <a
                  className={styles.link}
                  href="https://burncode.ru"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Site of BurnCode (opens in a new tab)"
                >
                  {t("experience.burncode-link")}
                </a>{" "}
                {t("experience.burncode-description")}
              </>
            }
            stack={["TypeScript", "React", "RTK", "MUI", "Docker"]}
          />
        </li>
        <li className={styles.listItem}>
          <Card
            header={`${t("experience.january")}${nbsp}2023 - ${t("experience.december")}${nbsp}2023`}
            title="Frontend Developer - EDUSENSE"
            description={
              <>
                {t("experience.paid-app")}
                <a
                  className={styles.link}
                  href="https://emaktab.uz"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Site of E-maktab (opens in a new tab)"
                >
                  {t("experience.paid-app-link")}
                </a>{" "}
                {t("experience.edusense-description")}
              </>
            }
            stack={[
              "TypeScript",
              "React",
              "Jest",
              "Express.js",
              "MongoDB",
              "Nginx",
            ]}
          />
        </li>
        <li className={styles.listItem}>
          <Card
            header={`${t("experience.march")}${nbsp}2021 - ${t("experience.december")}${nbsp}2022`}
            title="Web Developer - Law Firm Adviser"
            description={
              <>
                {t("experience.create-and-support")}{" "}
                <a
                  className={styles.link}
                  href="https://www.adviser-spb.ru/"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="Site of Law Firm Adviser (opens in a new tab)"
                >
                  {t("experience.corporate-site")}
                </a>
                {t("experience.SEO")}
              </>
            }
            stack={["HTML", "CSS", "BEM"]}
          />
        </li>
      </ul>
      <a
        className={styles.link}
        href={RESUME_LINKS[currentLanguage === "ru" ? "ru" : "en"]}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="CV"
      >
        <h3 className={styles.CVtitle}>
          {t("experience.full-CV")}
          <span className={styles.arrowLink}>
            <ArrowLink />
          </span>
        </h3>
      </a>
    </CollapsibleSection>
  );
};

export default Experience;
