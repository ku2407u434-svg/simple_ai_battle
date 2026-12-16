import { Link } from 'react-router-dom';
import { usePreferences } from '../context/PreferencesContext';

export default function Footer() {
  const { t } = usePreferences();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-links">
          <Link to="/about" className="inline-link">
            {t.nav.about}
          </Link>
          <span aria-hidden="true">·</span>
          <Link to="/contact" className="inline-link">
            {t.nav.contact}
          </Link>
          <span aria-hidden="true">·</span>
          <a
            href="https://github.com/ku2407u434-svg/simple_ai_battle"
            target="_blank"
            rel="noreferrer"
            className="inline-link"
          >
            GitHub
          </a>
        </div>
        <p className="footer-note">
          {t.brand} · {t.tagline}
        </p>
      </div>
    </footer>
  );
}
