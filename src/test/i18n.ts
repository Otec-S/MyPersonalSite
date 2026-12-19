// i18n instance for tests: same translations as production, loaded
// synchronously from the JSON files instead of over HTTP.
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../../public/locales/en/translation.json";
import ru from "../../public/locales/ru/translation.json";

i18n.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  supportedLngs: ["en", "ru"],
  resources: { en: { translation: en }, ru: { translation: ru } },
  interpolation: { escapeValue: false },
});

export default i18n;
