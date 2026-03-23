// src/admin/hooks/useAdminI18n.js
// Lightweight i18n hook for the admin dashboard.
// Reads the current language from LanguageContext (shared with the store).
// Returns a `ta` function (translate-admin) that resolves dot-notated keys.
import { useMemo } from 'react';
import { useLang } from '../../context/LanguageContext';
import { adminEn } from '../locales/en';
import { adminAr } from '../locales/ar';

const LOCALES = { en: adminEn, ar: adminAr };

/**
 * Resolves a dot-notated key against the active locale.
 * Falls back to English, then returns the key itself.
 */
function resolve(obj, key) {
  const parts = key.split('.');
  let val = obj;
  for (const k of parts) {
    val = val?.[k];
    if (val === undefined) return null;
  }
  return typeof val === 'string' ? val : null;
}

export function useAdminI18n() {
  const { lang } = useLang();

  const ta = useMemo(() => {
    const locale = LOCALES[lang] || LOCALES.en;
    const fallback = LOCALES.en;
    return (key) =>
      resolve(locale, key) ?? resolve(fallback, key) ?? key;
  }, [lang]);

  return { ta, lang };
}
