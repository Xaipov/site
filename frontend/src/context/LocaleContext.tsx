import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Locale = 'ru' | 'en';

type LocaleContextValue = {
  locale: Locale;
  toggleLocale: () => void;
  setLocale: (value: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ru');

  useEffect(() => {
    const saved = localStorage.getItem('locale');
    if (saved === 'ru' || saved === 'en') {
      setLocaleState(saved);
    }
  }, []);

  const setLocale = (value: Locale) => {
    setLocaleState(value);
    localStorage.setItem('locale', value);
  };

  const toggleLocale = () => setLocale(locale === 'ru' ? 'en' : 'ru');

  return (
    <LocaleContext.Provider value={{ locale, toggleLocale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}
