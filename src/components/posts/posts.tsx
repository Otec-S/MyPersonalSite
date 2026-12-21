import { FC } from "react";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "@components/collapsible-section/collapsible-section";
import { posts } from "./posts.data";
import PostCard from "./post-card";
import styles from "./posts.module.css";

const Posts: FC = () => {
  const { t } = useTranslation();

  if (posts.length === 0) {
    return null;
  }

  return (
    <CollapsibleSection
      id="posts"
      className={styles.posts}
      title={t("posts.title")}
      ariaLabel={t("nav.posts")}
    >
      <ul className={styles.list}>
        {posts.map((post) => (
          <li key={post.slug} className={styles.listItem}>
            <PostCard post={post} />
          </li>
        ))}
      </ul>
    </CollapsibleSection>
  );
};

export default Posts;
