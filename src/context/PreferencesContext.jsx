import { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n';

const PreferencesContext = createContext(null);

const FONT_PX = {
  sm: '15px',
  md: '17px',
  lg: '19px',
};

export function PreferencesProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('asha_lang') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('asha_theme') || 'light');
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('asha_font') || 'md');

  useEffect(() => {
    localStorage.setItem('asha_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('asha_theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('asha_font', fontSize);
    document.documentElement.style.fontSize = FONT_PX[fontSize] || '17px';
  }, [fontSize]);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <PreferencesContext.Provider
      value={{ lang, setLang, theme, setTheme, fontSize, setFontSize, t }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
