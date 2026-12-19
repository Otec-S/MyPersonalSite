import { FC } from "react";
import styles from "./navigation.module.css";
import NavigationItem from "./navigation-item/navigation-item";
import useSectionVisibility from "@components/shared/hooks/useSectionVisibility";
import { certificates } from "@components/certificates/certificates.data";
import { posts } from "@components/posts/posts.data";
import { buildPath } from "@components/shared/routing";
import { useTranslation } from "react-i18next";

interface Props {
  isHome?: boolean;
}

const Navigation: FC<Props> = ({ isHome = true }) => {
  const {
    about,
    experience,
    "private-projects": privateProjectsVisible,
    posts: postsVisible,
    certificates: certificatesVisible,
  } = useSectionVisibility();

  const { t, i18n } = useTranslation();
  const hasCertificates = certificates.length > 0;
  const hasPosts = posts.length > 0;
  // Off the home page, section links lead back to the home page sections.
  const prefix = isHome
    ? ""
    : buildPath(import.meta.env.BASE_URL, i18n.resolvedLanguage ?? "en", { page: "home" });

  return (
    <nav className={styles.navigation} aria-label="In-page jump links">
      <ul className={styles.navigationList}>
        <NavigationItem link={`${prefix}#about`} text={t("nav.about")} isActive={about} />
        <NavigationItem
          link={`${prefix}#experience`}
          text={t("nav.experience")}
          isActive={experience}
        />
        <NavigationItem
          link={`${prefix}#private-projects`}
          text={t("nav.private-projects")}
          isActive={privateProjectsVisible}
        />
        {hasPosts && (
          <NavigationItem
            link={`${prefix}#posts`}
            text={t("nav.posts")}
            isActive={postsVisible}
          />
        )}
        {hasCertificates && (
          <NavigationItem
            link={`${prefix}#certificates`}
            text={t("nav.certificates")}
            isActive={certificatesVisible}
          />
        )}
      </ul>
    </nav>
  );
};

export default Navigation;
