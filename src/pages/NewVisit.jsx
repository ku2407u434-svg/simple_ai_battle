import { Link } from 'react-router-dom';
import { Mic } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

export default function NewVisit() {
  const { user, loading } = useAuth();
  const { t } = usePreferences();

  if (loading) {
    return (
      <div className="page narrow">
        <div className="card">Loading…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page narrow">
        <section className="card">
          <h1>{t.newVisit.title}</h1>
          <p className="muted">{t.newVisit.loginPrompt}</p>
          <Link to="/login" className="btn btn-primary">
            {t.nav.login}
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <section className="card">
        <div className="step-icon" aria-hidden="true">
          <Mic size={20} />
        </div>
        <h1>{t.newVisit.title}</h1>
        <p className="muted">{t.newVisit.subtitle}</p>
      </section>
    </div>
  );
}
