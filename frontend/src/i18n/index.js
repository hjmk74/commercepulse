import en from "../locales/en.json";
import ar from "../locales/ar.json";
export const dictionaries = { en, ar };
export const translate = (language, key) =>
  dictionaries[language]?.[key] ?? en[key] ?? key;
