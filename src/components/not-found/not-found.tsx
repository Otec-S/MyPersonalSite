import { FC } from "react";
import { useTranslation } from "react-i18next";
import { toPostLang } from "@components/posts/posts.data";
import { buildPath, toAbsoluteUrl } from "@components/shared/routing";
import usePageMeta from "@components/shared/hooks/usePageMeta";
import mainStyles from "@components/main/main.module.css";
import styles from "./not-found.module.css";

interface Props {
  titleKey?: string;
  textKey?: string;
}

const NotFound: FC<Props> = ({ titleKey = "notFound.title", textKey = "notFound.text" }) => {
  const { t, i18n } = useTranslation();
  const lang = toPostLang(i18n.resolvedLanguage);
  const homePath = buildPath(import.meta.env.BASE_URL, lang, { page: "home" });
  const title = t(titleKey);

  usePageMeta({
    title,
    description: t(textKey),
    url: toAbsoluteUrl(homePath, import.meta.env.BASE_URL, import.meta.env.VITE_SITE_URL),
    locale: lang === "ru" ? "ru_RU" : "en_US",
    type: "website",
    noindex: true,
  });

  return (
    <main className={`${mainStyles.main} ${styles.notFound}`} aria-label={title}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text}>{t(textKey)}</p>
      <a className={styles.homeLink} href={homePath}>
        <span aria-hidden="true">← </span>
        {t("notFound.home")}
      </a>
    </main>
  );
};

export default NotFound;
