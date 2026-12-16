import { ShieldCheck, Smartphone, Users } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

const ICONS = [Users, ShieldCheck, Smartphone];

export default function About() {
  const { t } = usePreferences();

  return (
    <div className="page">
      <section className="section-intro">
        <h1>{t.about.title}</h1>
        <p className="lead">{t.about.lead}</p>
      </section>

      <section className="grid-3">
        {t.about.cards.map((card, i) => {
          const Icon = ICONS[i];
          return (
            <article key={card.title} className="card">
              <div className="step-icon" aria-hidden="true">
                <Icon size={20} />
              </div>
              <h2>{card.title}</h2>
              <p>{card.desc}</p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
