import { FC, useState } from "react";
import { useTranslation } from "react-i18next";
import CollapsibleSection from "@components/collapsible-section/collapsible-section";
import { certificates } from "./certificates.data";
import CertificateCarousel from "./certificate-carousel";
import CertificateModal from "./certificate-modal";
import styles from "./certificates.module.css";
import type { Certificate } from "./certificates.data";

const Certificates: FC = () => {
  const { t } = useTranslation();
  const [selectedCertificate, setSelectedCertificate] =
    useState<Certificate | null>(null);

  if (certificates.length === 0) {
    return null;
  }

  return (
    <CollapsibleSection
      id="certificates"
      className={styles.certificates}
      title={t("certificates.title")}
      ariaLabel={t("certificates.title")}
    >
      <CertificateCarousel
        certificates={certificates}
        onSelect={setSelectedCertificate}
      />
      {selectedCertificate && (
        <CertificateModal
          certificate={selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
        />
      )}
    </CollapsibleSection>
  );
};

export default Certificates;
