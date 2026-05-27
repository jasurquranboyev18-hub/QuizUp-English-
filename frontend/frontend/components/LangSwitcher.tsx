'use client';
import { useState, useRef, useEffect } from 'react';
import { useI18n, LANGUAGES, type Locale } from '@/store/i18nStore';
import { clsx } from 'clsx';

export default function LangSwitcher() {
  const { locale, setLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((l) => l.code === locale) ?? LANGUAGES[0];

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg3)] border border-[var(--border)] rounded-xl text-sm font-medium hover:border-sky-500 transition-colors"
      >
        <span>{current.flag}</span>
        <span className="hidden sm:block text-gray-300">{current.label}</span>
        <span className="text-gray-500 text-xs">▾</span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 bg-[var(--bg2)] border border-[var(--border)] rounded-xl overflow-hidden shadow-xl z-50 min-w-[140px]">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => { setLocale(lang.code); setOpen(false); }}
              className={clsx(
                'w-full flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors text-left',
                locale === lang.code
                  ? 'bg-sky-500/15 text-sky-400 font-semibold'
                  : 'text-gray-300 hover:bg-[var(--bg3)]',
              )}
            >
              <span>{lang.flag}</span>
              <span>{lang.label}</span>
              {locale === lang.code && <span className="ml-auto text-sky-400">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
