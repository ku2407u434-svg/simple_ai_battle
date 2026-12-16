import { Link } from 'react-router-dom';
import { usePreferences } from '../context/PreferencesContext';
import { WarliGatheredCircle } from '../components/heritage/WarliArt';

export default function About() {
  const { t } = usePreferences();

  return (
    <div className="page reading-col">
      <section className="section-intro">
        <h1>{t.about.title}</h1>
        <p className="lead">{t.about.lead}</p>
      </section>

      <section className="about-art-row">
        <WarliGatheredCircle label={t.about.warliAlt} />
        <aside className="card attribution-box">
          <p>{t.about.warliCredit}</p>
        </aside>
      </section>

      <section className="grid-3">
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
          style={{ width: '100%', maxWidth: '560px', borderRadius: '8px', marginTop: '0.5rem', display: 'block' }}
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
