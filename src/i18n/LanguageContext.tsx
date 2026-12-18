import React, { createContext, useContext, useEffect, useState } from 'react';

export type Lang = 'vi' | 'en';

const LANG_STORAGE_KEY = 'corecraft_lang_v1';

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  pick: <T>(vi: T, en: T) => T;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'vi',
  setLang: () => {},
  toggleLang: () => {},
  pick: (vi) => vi,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'vi') return saved;
    } catch {
      // ignore storage issues
    }
    return 'vi';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
    document.title =
      lang === 'en'
        ? 'CoreCraft — Big Tech Hand-Coding, Architecture & AI Systems Arena'
        : 'CoreCraft — Big Tech Code Tay, Kiến trúc & System Design';
  }, [lang]);

  const setLang = (next: Lang) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'vi' ? 'en' : 'vi'));
  const pick = <T,>(vi: T, en: T): T => (lang === 'en' ? en : vi);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, pick }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLang(): LanguageContextValue {
  return useContext(LanguageContext);
}
