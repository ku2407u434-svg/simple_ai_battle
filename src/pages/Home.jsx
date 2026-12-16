import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { HeritageHeadingReveal, useWarliEntrance } from '../components/motion/GsapAnimations';
import { WarliVillageWalk } from '../components/heritage/WarliArt';
import LaalPaarBorder, { HeritageLeafDivider } from '../components/heritage/LaalPaarBorder';

export default function Home() {
  const { user } = useAuth();
  const { t } = usePreferences();
  const warliRef = useRef(null);
  useWarliEntrance(warliRef);

  return (
    <div className="page">
      <section className="card heritage-hero-card">
        <LaalPaarBorder />
        <div className="heritage-hero-body">
          <HeritageHeadingReveal text={t.home.title} as="h1" />
          <p className="lead">{t.home.subtitle}</p>
          <div className="hero-actions">
            <Link to={user ? '/new-visit' : '/login'} className="btn btn-primary">
              <Mic size={18} aria-hidden="true" />
              <span>{t.home.primaryCta}</span>
            </Link>
            <Link to={user ? '/dashboard' : '/login'} className="btn btn-secondary">
              {t.home.secondaryCta}
            </Link>
          </div>

          <div ref={warliRef} className="warli-banner">
            <WarliVillageWalk label={t.home.warliAlt} />
          </div>
        </div>
        <LaalPaarBorder flip />
      </section>

      <HeritageLeafDivider />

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
