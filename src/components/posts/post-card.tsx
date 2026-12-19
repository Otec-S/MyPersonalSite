import { FC } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLink, LinkedInIcon } from "@assets/icons";
import { buildPath } from "@components/shared/routing";
import { makeExcerpt, textAfterTitle, type Post } from "./post-parser";
import { toPostLang } from "./posts.data";
import { formatPostDate } from "./format-date";
import styles from "./post-card.module.css";

interface Props {
  post: Post;
}

const PostCard: FC<Props> = ({ post }) => {
  const { t, i18n } = useTranslation();
  const lang = toPostLang(i18n.resolvedLanguage);
  const version = post.versions[lang];
  const href = buildPath(import.meta.env.BASE_URL, lang, { page: "post", slug: post.slug });

  return (
    <article className={styles.card}>
      <span className={styles.activeCard}></span>
      <header className={styles.header}>
        <span className={styles.label}>
          <span className={styles.labelIcon} aria-hidden="true">
            <LinkedInIcon />
          </span>
          {t("posts.label")}
        </span>
        <time className={styles.date} dateTime={post.date}>
          {formatPostDate(post.date, lang)}
        </time>
      </header>
      <div className={styles.body}>
        <h3 className={styles.title}>
          <a className={styles.titleLink} href={href}>
            {version.title}
            <span className={styles.arrowLink} aria-hidden="true">
              <ArrowLink />
            </span>
          </a>
        </h3>
        <p className={styles.excerpt}>{makeExcerpt(textAfterTitle(version.body, version.title))}</p>
        <a className={styles.readLink} href={href}>
          {t("posts.read")}
        </a>
      </div>
    </article>
  );
};

export default PostCard;
