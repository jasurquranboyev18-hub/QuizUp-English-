'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Locale = 'en' | 'uz' | 'ru' | 'fr' | 'de' | 'tr' | 'ko' | 'es' | 'kk' | 'ar';

interface I18nState {
  locale: Locale;
  translations: Record<string, any>;
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const cache: Record<string, any> = {};

async function loadTranslations(locale: Locale): Promise<Record<string, any>> {
  if (cache[locale]) return cache[locale];
  try {
    const res = await fetch(`/locales/${locale}/common.json`);
    const data = await res.json();
    cache[locale] = data;
    return data;
  } catch {
    return {};
  }
}

function getNestedValue(obj: any, key: string): string {
  return key.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : null), obj) ?? key;
}

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      locale: 'en' as Locale,
      translations: {},

      setLocale: async (locale: Locale) => {
        const translations = await loadTranslations(locale);
        set({ locale, translations });
      },

      t: (key: string, vars?: Record<string, string | number>) => {
        const val = getNestedValue(get().translations, key);
        if (!vars) return val;
        return Object.entries(vars).reduce(
          (str, [k, v]) => str.replace(new RegExp(`{{${k}}}`, 'g'), String(v)),
          val,
        );
      },
    }),
    {
      name: 'quizup-i18n',
      partialize: (s) => ({ locale: s.locale }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          loadTranslations(state.locale).then((translations) => {
            state.translations = translations;
          });
        }
      },
    },
  ),
);

// Language metadata — 9 ta til
export const LANGUAGES: { code: Locale; label: string; flag: string }[] = [
  { code: 'en', label: 'English',   flag: '🇬🇧' },
  { code: 'uz', label: "O'zbek",    flag: '🇺🇿' },
  { code: 'ru', label: 'Русский',   flag: '🇷🇺' },
  { code: 'fr', label: 'Français',  flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch',   flag: '🇩🇪' },
  { code: 'tr', label: 'Türkçe',    flag: '🇹🇷' },
  { code: 'ko', label: '한국어',      flag: '🇰🇷' },
  { code: 'es', label: 'Español',   flag: '🇪🇸' },
  { code: 'kk', label: 'Қазақша',   flag: '🇰🇿' },
  { code: 'ar', label: 'العربية',   flag: '🇸🇦' },
];
