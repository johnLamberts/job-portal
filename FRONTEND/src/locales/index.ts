import { en } from "./en";
import { ja } from "./ja";
import { ko } from "./ko";
import { Language } from "./translation";
import { TranslationSchema } from "./types";
import { zh } from "./zh";

export const translations: Record<Language, TranslationSchema> = {
  en,
  ja,
  ko,
  zh
} as const;

export type AvailableLanguages = keyof typeof translations;

export const defaultLanguage: AvailableLanguages = 'en';

export default translations;
