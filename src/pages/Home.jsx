import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardList, Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

const STEP_ICONS = [Mic, CheckCircle2, ClipboardList];

export default function Home() {
  const { user } = useAuth();
  const { t } = usePreferences();

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-copy">
          <span className="badge">{t.home.badge}</span>
          <h1>{t.home.title}</h1>
          <p className="lead">{t.home.subtitle}</p>
          <div className="hero-actions">
            <Link to={user ? '/new-visit' : '/login'} className="btn btn-primary">
              <Mic size={18} aria-hidden="true" />
              <span>{t.home.primaryCta}</span>
            </Link>
            <Link to={user ? '/dashboard' : '/login'} className="btn btn-secondary">
              <span>{t.home.secondaryCta}</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="hero-preview card" aria-label="Sample structured visit note">
          <div className="preview-header">
            <span className="status-dot" aria-hidden="true" />
            <span className="preview-label">Sample Visit Draft</span>
          </div>
          <p className="preview-quote">
            “મીનાબેન, ૭મો મહિનો ગર્ભાવસ્થા, લોહીનું દબાણ સામાન્ય, આયર્ન ગોળીઓ ચાલુ છે. આવતા ગુરુવારે ફરી મુલાકાત.”
          </p>
          <dl className="preview-fields">
            <div>
              <dt>Patient</dt>
              <dd>Meenaben (ANC - 7th month)</dd>
            </div>
            <div>
              <dt>Follow-up</dt>
              <dd>Next Thursday</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section">
        <h2>{t.home.howTitle}</h2>
        <div className="grid-3">
          {t.home.steps.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <article key={step.title} className="card step-card">
                <div className="step-icon" aria-hidden="true">
                  <Icon size={20} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
