import { FC } from "react";
import { useTranslation } from "react-i18next";
import { posts } from "./posts.data";
import PostCard from "./post-card";
import styles from "./posts.module.css";

const Posts: FC = () => {
  const { t } = useTranslation();

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className={styles.posts} id="posts" aria-label={t("nav.posts")}>
      <div className={styles.titleWrapper}>
        <h2 className={styles.title}>{t("posts.title")}</h2>
      </div>
      <ul className={styles.list}>
        {posts.map((post) => (
          <li key={post.slug} className={styles.listItem}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Posts;
