import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useStaggerList, useWarliEntrance } from '../components/motion/GsapAnimations';
import { WarliVillageWalk } from '../components/heritage/WarliArt';
import LaalPaarBorder, { HeritageLeafDivider } from '../components/heritage/LaalPaarBorder';
import { MinimalistHero } from '../components/ui/minimalist-hero';

export default function Home() {
  const { user } = useAuth();
  const { t } = usePreferences();
  const warliRef = useRef(null);
  const stepsRef = useRef(null);

  useWarliEntrance(warliRef);
  useStaggerList(stepsRef, []);

  return (
    <div className="page">
      <section className="card heritage-hero-card">
        <LaalPaarBorder />
        <MinimalistHero
          tagline={t.home.title}
          mainText={t.home.subtitle}
          imageSrc="/images/asha-worker-hero.webp"
          imageAlt={t.home.workerAlt}
          overlayText={{
            part1: t.home.heroPart1,
            part2: t.home.heroPart2,
          }}
          actions={
            <>
              <Link to={user ? '/new-visit' : '/login'} className="btn btn-primary">
                <Mic size={18} aria-hidden="true" />
                <span>{t.home.primaryCta}</span>
              </Link>
              <Link to={user ? '/dashboard' : '/login'} className="btn btn-secondary">
                {t.home.secondaryCta}
              </Link>
            </>
          }
        />
        <LaalPaarBorder flip />
      </section>

      <div ref={warliRef} className="warli-banner" style={{ marginTop: 0, display: 'flex', justifyContent: 'center' }}>
        <WarliVillageWalk label={t.home.warliAlt} />
      </div>

      <HeritageLeafDivider />

      <section className="section">
        <h2>{t.home.howTitle}</h2>
        <ol ref={stepsRef} className="flow-list">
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
