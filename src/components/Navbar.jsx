import { Link, useNavigate } from 'react-router-dom';
import {
  Contrast,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Mic,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import DurgaEyeMark from './heritage/DurgaEyeMark';
import { NavBar } from './ui/tubelight-navbar';

const LANGS = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'hi', label: 'हिं', name: 'Hindi' },
  { code: 'gu', label: 'ગુ', name: 'Gujarati' },
];

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const { lang, setLang, theme, cycleTheme, fontScale, cycleFontScale, t } = usePreferences();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const navItems = [
    { name: t.nav.home, url: '/', icon: Home },
    { name: t.nav.newVisit, url: '/new-visit', icon: Mic },
    { name: t.nav.dashboard, url: '/dashboard', icon: LayoutDashboard },
    { name: t.nav.about, url: '/about', icon: Info },
    { name: t.nav.contact, url: '/contact', icon: Mail },
  ];

  const themeIcon =
    theme === 'dark' ? <Sun size={16} /> : theme === 'hc' ? <Contrast size={16} /> : <Moon size={16} />;

  const themeLabel =
    theme === 'light'
      ? 'Theme: Light (switch to Dark)'
      : theme === 'dark'
        ? 'Theme: Dark (switch to High Contrast)'
        : 'Theme: High Contrast (switch to Light)';

  const leading = (
    <Link to="/" className="brand">
      <DurgaEyeMark />
      <span className="brand-name">{t.brand}</span>
    </Link>
  );

  const trailing = (
    <>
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
        className="icon-btn icon-btn-compact"
        aria-label={`Text size ${Math.round(Number(fontScale) * 100)}%`}
        onClick={cycleFontScale}
      >
        <span className="aa-label">
          {fontScale === '1' ? 'Aa' : fontScale === '1.15' ? 'Aa+' : 'Aa++'}
        </span>
      </button>

      <button
        type="button"
        className="icon-btn icon-btn-compact"
        aria-label={themeLabel}
        onClick={cycleTheme}
      >
        {themeIcon}
      </button>

      {user ? (
        <div className="auth-pill">
          <span className="auth-name">
            <User size={14} aria-hidden="true" />
            <span className="hidden xl:inline">
              {profile?.name || user.displayName || user.email}
            </span>
          </span>
          <button
            type="button"
            className="btn-ghost-sm"
            onClick={handleLogout}
            aria-label={t.nav.logout}
          >
            <LogOut size={14} aria-hidden="true" />
            <span className="hidden xl:inline">{t.nav.logout}</span>
          </button>
        </div>
      ) : (
        <Link to="/login" className="btn btn-primary btn-sm">
          {t.nav.login}
        </Link>
      )}
    </>
  );

  return <NavBar items={navItems} leading={leading} trailing={trailing} />;
}
