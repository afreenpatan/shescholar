import en from '../locales/en.json';
import te from '../locales/te.json';
import hi from '../locales/hi.json';
import type { LanguageCode } from '../types/sheScholar';

const dictionaries: Record<LanguageCode, Record<string, string>> = {
  en,
  te,
  hi,
};

export function translate(lang: LanguageCode, key: string): string {
  return dictionaries[lang]?.[key] ?? dictionaries.en[key] ?? key;
}

export const LANGUAGES: { code: LanguageCode; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
];
