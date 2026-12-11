import React, { createContext, useContext, useEffect, useState } from 'react';
import { Language } from '../types/database';
import { getTranslations, TranslationDictionary } from '../i18n/translations';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface LanguageContextValue {
  language: Language;
  dir: 'ltr' | 'rtl';
  t: TranslationDictionary;
  setLanguage: (lang: Language, userId?: string) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('aaa_lang');
    if (saved === 'ms' || saved === 'en' || saved === 'ar') return saved;
    return 'ms'; // Default language: Bahasa Melayu
  });

  const dir: 'ltr' | 'rtl' = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    localStorage.setItem('aaa_lang', language);
  }, [language, dir]);

  const setLanguage = async (next: Language, userId?: string) => {
    setLanguageState(next);
    if (userId && isSupabaseConfigured) {
      await supabase.from('profiles').update({ preferred_language: next }).eq('id', userId);
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        dir,
        t: getTranslations(language),
        setLanguage,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
