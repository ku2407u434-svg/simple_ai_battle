import { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n';

const PreferencesContext = createContext(null);

const SCALES = ['1', '1.15', '1.3'];
const THEMES = ['light', 'dark', 'hc'];

const INDIC_FONT_URLS = {
  hi: 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;600;800&display=swap',
  gu: 'https://fonts.googleapis.com/css2?family=Baloo+Bhai+2:wght@400;600;800&display=swap',
};

function ensureIndicFontLoaded(lang) {
  const href = INDIC_FONT_URLS[lang];
  if (!href) return;
  const id = `asha-font-${lang}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

export function PreferencesProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('asha_lang') || 'en');
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('asha_theme');
    return THEMES.includes(saved) ? saved : 'light';
  });
  const [fontScale, setFontScale] = useState(() => {
    const saved = localStorage.getItem('asha_font_scale');
    return SCALES.includes(saved) ? saved : '1';
  });

  useEffect(() => {
    localStorage.setItem('asha_lang', lang);
    document.documentElement.lang = lang;
    ensureIndicFontLoaded(lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('asha_theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('asha_font_scale', fontScale);
    document.documentElement.style.setProperty('--font-scale', fontScale);
  }, [fontScale]);

  function cycleTheme() {
    setTheme((prev) => THEMES[(THEMES.indexOf(prev) + 1) % THEMES.length]);
  }

  function cycleFontScale() {
    setFontScale((prev) => SCALES[(SCALES.indexOf(prev) + 1) % SCALES.length]);
  }

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <PreferencesContext.Provider
      value={{
        lang,
        setLang,
        theme,
        setTheme,
        cycleTheme,
        fontScale,
        setFontScale,
        cycleFontScale,
        t,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
