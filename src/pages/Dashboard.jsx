import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

export default function Dashboard() {
  const { user, profile, loading } = useAuth();
  const { t } = usePreferences();

  if (loading) {
    return (
      <div className="page">
        <div className="card">Loading…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page narrow">
        <section className="card">
          <h1>{t.dashboard.title}</h1>
          <p className="muted">{t.dashboard.loginPrompt}</p>
          <Link to="/login" className="btn btn-primary">
            {t.nav.login}
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <section className="page-header">
        <div>
          <h1>{t.dashboard.title}</h1>
          <p className="muted">
            {t.dashboard.welcome}, <strong>{profile?.name || user.displayName || user.email}</strong> ·{' '}
            {t.dashboard.roleNote}: <span className="role-chip">{profile?.role || 'worker'}</span>
          </p>
        </div>
        <Link to="/new-visit" className="btn btn-primary">
          {t.nav.newVisit}
        </Link>
      </section>

      <section className="card empty-state">
        <div className="step-icon" aria-hidden="true">
          <ClipboardList size={20} />
        </div>
        <h2>{t.dashboard.subtitle}</h2>
      </section>
    </div>
  );
}
