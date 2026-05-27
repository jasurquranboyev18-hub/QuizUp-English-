'use client';
import { useEffect } from 'react';
import { useI18n } from '@/store/i18nStore';

const RTL_LOCALES = ['ar'];

export default function RtlProvider() {
  const { locale } = useI18n();

  useEffect(() => {
    const isRtl = RTL_LOCALES.includes(locale);
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
