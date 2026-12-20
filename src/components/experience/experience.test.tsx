import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import i18next from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import en from "../../../public/locales/en/translation.json";
import ru from "../../../public/locales/ru/translation.json";
import Experience from "./experience";

const createTestI18n = async (detectedLng: string) => {
  const instance = i18next.createInstance();
  await instance.use(initReactI18next).init({
    lng: detectedLng,
    fallbackLng: "en",
    supportedLngs: ["en", "ru"],
    nonExplicitSupportedLngs: true,
    resources: { en: { translation: en }, ru: { translation: ru } },
    interpolation: { escapeValue: false },
  });
  return instance;
};

describe("Experience CV link", () => {
  it("points to the Russian CV when browser detection initializes i18n with ru-RU", async () => {
    const instance = await createTestI18n("ru-RU");
    expect(instance.language).toBe("ru-RU");
    expect(instance.resolvedLanguage).toBe("ru");

    render(
      <I18nextProvider i18n={instance}>
        <Experience />
      </I18nextProvider>
    );

    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute(
      "href",
      expect.stringMatching(/resume\/resume-ru\.pdf$/)
    );
  });

  it("points to the English CV for English regional locales", async () => {
    const instance = await createTestI18n("en-US");
    render(
      <I18nextProvider i18n={instance}>
        <Experience />
      </I18nextProvider>
    );

    expect(screen.getByRole("link", { name: "CV" })).toHaveAttribute(
      "href",
      expect.stringMatching(/resume\/resume-en\.pdf$/)
    );
  });
});
