import { FC, Fragment } from "react";
import { useTranslation } from "react-i18next";
import { ArrowLink } from "@assets/icons";
import NotFound from "@components/not-found/not-found";
import { formatPostDate } from "@components/posts/format-date";
import {
  linkify,
  makeExcerpt,
  POST_LANGS,
  stripLeadingTitle,
  textAfterTitle,
  toParagraphs,
  type Lang,
  type Post,
} from "@components/posts/post-parser";
import { getPost, toPostLang } from "@components/posts/posts.data";
import usePageMeta, { type PageMeta } from "@components/shared/hooks/usePageMeta";
import { buildPath, toAbsoluteUrl } from "@components/shared/routing";
import mainStyles from "@components/main/main.module.css";
import styles from "./post-page.module.css";

interface Props {
  slug: string;
}

const BASE = import.meta.env.BASE_URL;
const absoluteUrl = (path: string) => toAbsoluteUrl(path, BASE, import.meta.env.VITE_SITE_URL);

const postMeta = (post: Post, lang: Lang): PageMeta => {
  const version = post.versions[lang];
  const description = makeExcerpt(textAfterTitle(version.body, version.title), 160);
  const urls = Object.fromEntries(
    POST_LANGS.map((l) => [l, absoluteUrl(buildPath(BASE, l, { page: "post", slug: post.slug }))])
  ) as Record<Lang, string>;

  return {
    title: version.title,
    description,
    url: urls[lang],
    locale: lang === "ru" ? "ru_RU" : "en_US",
    type: "article",
    alternates: urls,
    defaultAlternate: urls.en,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: version.title,
      description,
      datePublished: post.date,
      inLanguage: lang,
      url: urls[lang],
      mainEntityOfPage: urls[lang],
      sameAs: post.linkedinUrl,
      author: {
        "@type": "Person",
        name: "Sergey Grigorash",
        url: absoluteUrl(buildPath(BASE, lang, { page: "home" })),
      },
    },
  };
};

const PostText: FC<{ body: string }> = ({ body }) => (
  <div className={styles.text}>
    {toParagraphs(body).map((lines, paragraphIndex) => (
      <p key={paragraphIndex}>
        {lines.map((line, lineIndex) => (
          <Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            {linkify(line).map((segment, segmentIndex) =>
              segment.type === "link" ? (
                <a
                  key={segmentIndex}
                  className={styles.inlineLink}
                  href={segment.href}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {segment.value}
                </a>
              ) : (
                <Fragment key={segmentIndex}>{segment.value}</Fragment>
              )
            )}
          </Fragment>
        ))}
      </p>
    ))}
  </div>
);

const PostArticle: FC<{ post: Post; lang: Lang }> = ({ post, lang }) => {
  const { t } = useTranslation();
  const version = post.versions[lang];
  usePageMeta(postMeta(post, lang));

  return (
    <main className={mainStyles.main} aria-label={version.title}>
      <article className={styles.post} lang={lang}>
        <a className={styles.backLink} href={`${BASE}${lang}/#posts`}>
          <span aria-hidden="true">← </span>
          {t("posts.back")}
        </a>
        <h1 className={styles.title}>{version.title}</h1>
        <p className={styles.meta}>
          <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time>
          {lang !== post.originalLang && (
            <span className={styles.translated}>
              {t(`posts.translatedFrom.${post.originalLang}`)}
            </span>
          )}
        </p>
        <PostText body={stripLeadingTitle(version.body, version.title)} />
        <a
          className={styles.originalLink}
          href={post.linkedinUrl}
          target="_blank"
          rel="noreferrer noopener"
        >
          {t("posts.original")}
          <span className={styles.arrowLink} aria-hidden="true">
            <ArrowLink />
          </span>
        </a>
      </article>
    </main>
  );
};

const PostPage: FC<Props> = ({ slug }) => {
  const { i18n } = useTranslation();
  const lang = toPostLang(i18n.resolvedLanguage);
  const post = getPost(slug);

  if (!post) {
    return <NotFound titleKey="posts.notFound" textKey="posts.notFoundText" />;
  }
  return <PostArticle post={post} lang={lang} />;
};

export default PostPage;
