import { FC } from "react";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "@components/collapsible-section/collapsible-section";
import { projects } from "./projects.data";
import ProjectCard from "./project-card";
import styles from "./private-projects.module.css";

const PrivateProjects: FC = () => {
  const { t } = useTranslation();

  if (projects.length === 0) {
    return null;
  }

  return (
    <CollapsibleSection
      id="private-projects"
      className={styles.privateProjects}
      title={t("privateProjects.title")}
      ariaLabel={t("privateProjects.title")}
    >
      <ul className={styles.list}>
        {projects.map((project) => (
          <li key={project.id} className={styles.listItem}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </CollapsibleSection>
  );
};

export default PrivateProjects;
