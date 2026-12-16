import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, X, Mic, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

const LANGS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'hi', label: 'हिं', name: 'Hindi' },
  { code: 'gu', label: 'ગુ', name: 'Gujarati' },
];

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const { lang, setLang, theme, setTheme, fontSize, setFontSize, t } = usePreferences();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <Mic size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-name">{t.brand}</span>
        </Link>

        <button
          type="button"
          className="icon-btn mobile-toggle"
          aria-label={t.a11y.menu}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className={`nav-collapse ${menuOpen ? 'open' : ''}`}>
          <nav aria-label="Primary" className="nav-links">
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>
              {t.nav.home}
            </NavLink>
            <NavLink to="/about" onClick={() => setMenuOpen(false)}>
              {t.nav.about}
            </NavLink>
            <NavLink to="/new-visit" onClick={() => setMenuOpen(false)}>
              {t.nav.newVisit}
            </NavLink>
            <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>
              {t.nav.dashboard}
            </NavLink>
            <NavLink to="/contact" onClick={() => setMenuOpen(false)}>
              {t.nav.contact}
            </NavLink>
          </nav>

          <div className="nav-controls">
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

            <div className="segmented" role="group" aria-label="Text size">
              <button
                type="button"
                className={fontSize === 'sm' ? 'active' : ''}
                aria-label={t.a11y.fontSmaller}
                onClick={() => setFontSize('sm')}
              >
                A-
              </button>
              <button
                type="button"
                className={fontSize === 'md' ? 'active' : ''}
                aria-label={t.a11y.fontNormal}
                onClick={() => setFontSize('md')}
              >
                A
              </button>
              <button
                type="button"
                className={fontSize === 'lg' ? 'active' : ''}
                aria-label={t.a11y.fontLarger}
                onClick={() => setFontSize('lg')}
              >
                A+
              </button>
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-label={theme === 'dark' ? t.a11y.toggleLight : t.a11y.toggleDark}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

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
