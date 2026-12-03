import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './en';
import fil from './fil';

const DICT = { en, fil };
const Ctx = createContext(null);

function initialLang() {
  try {
    const saved = localStorage.getItem('ligtas.v1.lang');
    if (saved === 'en' || saved === 'fil') return saved;
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('fil') || nav.startsWith('tl') ? 'fil' : 'en';
  } catch {
    return 'en';
  }
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === 'fil' ? 'fil' : 'en';
    try {
      localStorage.setItem('ligtas.v1.lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const t = useCallback(
    (key, params) => {
      let s = DICT[lang][key] ?? DICT.en[key] ?? key;
      if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v));
      return s;
    },
    [lang],
  );

  // For content objects shaped like { en: '...', fil: '...' }.
  const pick = useCallback((obj) => (obj ? obj[lang] ?? obj.en : ''), [lang]);

  const value = useMemo(() => ({ lang, setLang, t, pick }), [lang, t, pick]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useT = () => useContext(Ctx);

export function useDocTitle(title) {
  useEffect(() => {
    const base = 'Ligtas Diliman';
    document.title = title ? `${title} | ${base}` : `${base} | UP Diliman Disaster Management Information System (DMIS)`;
  }, [title]);
}
