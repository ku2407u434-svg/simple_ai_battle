import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePreferences } from '../context/PreferencesContext';
import { useStaggerList } from '../components/motion/GsapAnimations';

export default function About() {
  const { t } = usePreferences();
  const cardsRef = useRef(null);
  useStaggerList(cardsRef, []);

  return (
    <div className="page about-col">
      <section className="section-intro">
        <h1>{t.about.title}</h1>
        <p className="lead">{t.about.lead}</p>
      </section>

      <section className="card about-art-card">
        <img
          src="/images/warli-heritage.webp"
          alt={t.about.warliAlt}
          width={760}
          height={540}
          loading="lazy"
          className="about-warli-img"
        />
        <p className="muted" style={{ fontSize: 'var(--text-sm)', margin: 0 }}>
          {t.about.warliCredit}
        </p>
      </section>

      <section ref={cardsRef} className="about-cards">
        {t.about.cards.map((card) => (
          <article key={card.title} className="card">
            <h2>{card.title}</h2>
            <p className="muted">{card.desc}</p>
          </article>
        ))}
      </section>

      <section className="card">
        <h2>{t.about.howVideoTitle}</h2>
        <video
          src="/media/asha-kolam-flow.mp4"
          controls
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          style={{
            width: '100%',
            maxWidth: '640px',
            borderRadius: '18px',
            marginTop: '0.75rem',
            display: 'block',
          }}
        />
      </section>

      <div>
        <Link to="/new-visit" className="btn btn-primary">
          {t.home.primaryCta}
        </Link>
      </div>
    </div>
  );
}
