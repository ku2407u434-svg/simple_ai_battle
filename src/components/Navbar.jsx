import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Contrast, Menu, Moon, Sun, X, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import DurgaEyeMark from './heritage/DurgaEyeMark';

const LANGS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'hi', label: 'हिं', name: 'Hindi' },
  { code: 'gu', label: 'ગુ', name: 'Gujarati' },
];

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const { lang, setLang, theme, cycleTheme, fontScale, cycleFontScale, t } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    navigate('/');
  }

  const themeIcon =
    theme === 'dark' ? <Sun size={18} /> : theme === 'hc' ? <Contrast size={18} /> : <Moon size={18} />;

  const themeLabel =
    theme === 'light'
      ? 'Theme: Light (switch to Dark)'
      : theme === 'dark'
        ? 'Theme: Dark (switch to High Contrast)'
        : 'Theme: High Contrast (switch to Light)';

  return (
    <header className="navbar navbar-heritage">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <DurgaEyeMark />
          <span className="brand-name">{t.brand}</span>
        </Link>

        <div className="mobile-utility-row">
          <div className="segmented" role="group" aria-label={t.a11y.language}>
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                className={lang === l.code ? 'active' : ''}
                aria-label={l.name}
                aria-pressed={lang === l.code}
                onClick={() => setLang(l.code)}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="icon-btn"
            aria-label={`Text size ${Math.round(Number(fontScale) * 100)}%`}
            onClick={cycleFontScale}
          >
            <span className="aa-label">
              {fontScale === '1' ? 'Aa' : fontScale === '1.15' ? 'Aa+' : 'Aa++'}
            </span>
          </button>

          <button
            type="button"
            className="icon-btn"
            aria-label={themeLabel}
            onClick={cycleTheme}
          >
            {themeIcon}
          </button>

          <button
            ref={toggleBtnRef}
            type="button"
            className="icon-btn mobile-toggle"
            aria-label={t.a11y.menu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className={`nav-collapse ${menuOpen ? 'open' : ''}`}>
          <nav aria-label="Primary" className="nav-links">
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>
              {t.nav.home}
            </NavLink>
            <NavLink to="/new-visit" onClick={() => setMenuOpen(false)}>
              {t.nav.newVisit}
            </NavLink>
            <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>
              {t.nav.dashboard}
            </NavLink>
            <NavLink to="/about" onClick={() => setMenuOpen(false)}>
              {t.nav.about}
            </NavLink>
            <NavLink to="/contact" onClick={() => setMenuOpen(false)}>
              {t.nav.contact}
            </NavLink>
          </nav>

          <div className="nav-controls">
            <div className="desktop-utilities">
              <div className="segmented" role="group" aria-label={t.a11y.language}>
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    className={lang === l.code ? 'active' : ''}
                    aria-label={l.name}
                    aria-pressed={lang === l.code}
                    onClick={() => setLang(l.code)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="icon-btn"
                aria-label={`Text size ${Math.round(Number(fontScale) * 100)}%`}
                onClick={cycleFontScale}
              >
                <span className="aa-label">
                  {fontScale === '1' ? 'Aa' : fontScale === '1.15' ? 'Aa+' : 'Aa++'}
                </span>
              </button>

              <button
                type="button"
                className="icon-btn"
                aria-label={themeLabel}
                onClick={cycleTheme}
              >
                {themeIcon}
              </button>
            </div>

            {user ? (
              <div className="auth-pill">
                <span className="auth-name">
                  <User size={15} aria-hidden="true" />
                  <span>{profile?.name || user.displayName || user.email}</span>
                </span>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={handleLogout}
                  aria-label={t.nav.logout}
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>{t.nav.logout}</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="btn btn-primary btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                {t.nav.login}
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
