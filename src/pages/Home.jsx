import { Link } from 'react-router-dom';
import { Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { HeritageHeadingReveal } from '../components/motion/GsapAnimations';
import { WarliVillageWalk } from '../components/heritage/WarliArt';

export default function Home() {
  const { user } = useAuth();
  const { t } = usePreferences();

  return (
    <div className="page">
      <section className="hero-single">
        <HeritageHeadingReveal text={t.home.title} as="h1" />
        <p className="lead">{t.home.subtitle}</p>
        <div className="hero-actions">
          <Link to={user ? '/new-visit' : '/login'} className="btn btn-primary">
            <Mic size={18} aria-hidden="true" />
            <span>{t.home.primaryCta}</span>
          </Link>
          <Link to={user ? '/dashboard' : '/login'} className="inline-link">
            {t.home.secondaryCta}
          </Link>
        </div>

        <div className="warli-banner">
          <WarliVillageWalk label={t.home.warliAlt} />
        </div>
      </section>

      <section className="section">
        <h2>{t.home.howTitle}</h2>
        <ol className="flow-list">
          {t.home.steps.map((step) => (
            <li key={step.title} className="card flow-item">
              <h3>{step.title}</h3>
              <p className="muted">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
