import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { AlertTriangle, CalendarClock, ClipboardList, Trash2 } from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

export default function Dashboard() {
  const { user, profile, loading } = useAuth();
  const { t } = usePreferences();

  const [visits, setVisits] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [filter, setFilter] = useState('all');
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  const isSupervisor = profile?.role === 'supervisor';

  useEffect(() => {
    if (!user) return;
    setFetching(true);
    setError('');

    const visitsRef = collection(db, 'visits');
    const q = isSupervisor
      ? query(visitsRef, orderBy('createdAt', 'desc'))
      : query(visitsRef, where('workerId', '==', user.uid));

    const unsubVisits = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() || 0;
          const tb = b.createdAt?.toMillis?.() || 0;
          return tb - ta;
        });
        setVisits(items);
        setFetching(false);
      },
      (err) => {
        setError(err.message || 'Could not load visits.');
        setFetching(false);
      }
    );

    let unsubFeedback = () => {};
    if (isSupervisor) {
      const fbQ = query(collection(db, 'feedback'), orderBy('createdAt', 'desc'));
      unsubFeedback = onSnapshot(
        fbQ,
        (snap) => {
          setFeedback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        },
        () => {}
      );
    }

    return () => {
      unsubVisits();
      unsubFeedback();
    };
  }, [user, isSupervisor]);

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

  const urgentCount = visits.filter((v) => v.urgent).length;
  const followUpCount = visits.filter((v) => Boolean(v.followUpDate)).length;

  const filteredVisits = visits.filter((v) => {
    if (filter === 'urgent') return v.urgent;
    if (filter === 'followup') return Boolean(v.followUpDate);
    return true;
  });

  async function handleDelete(id) {
    try {
      await deleteDoc(doc(db, 'visits', id));
    } catch (err) {
      setError(err.message || 'Could not delete visit.');
    }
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

      <section className="grid-3" aria-label="Visit summary metrics">
        <article className="card stat-card">
          <span className="stat-label">{t.dashboard.statsTotal}</span>
          <strong className="stat-value">{visits.length}</strong>
        </article>
        <article className="card stat-card">
          <span className="stat-label">{t.dashboard.statsUrgent}</span>
          <strong className="stat-value stat-danger">{urgentCount}</strong>
        </article>
        <article className="card stat-card">
          <span className="stat-label">{t.dashboard.statsFollowUps}</span>
          <strong className="stat-value">{followUpCount}</strong>
        </article>
      </section>

      <section className="section">
        <div className="segmented" role="tablist" aria-label="Filter visits">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            {t.dashboard.filterAll}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'urgent'}
            className={filter === 'urgent' ? 'active' : ''}
            onClick={() => setFilter('urgent')}
          >
            {t.dashboard.filterUrgent} ({urgentCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'followup'}
            className={filter === 'followup' ? 'active' : ''}
            onClick={() => setFilter('followup')}
          >
            {t.dashboard.filterFollowUp} ({followUpCount})
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginTop: '1rem' }}>
            {error}
          </div>
        )}

        {fetching ? (
          <div className="card" style={{ marginTop: '1rem' }}>
            Loading…
          </div>
        ) : filteredVisits.length === 0 ? (
          <div className="card empty-state" style={{ marginTop: '1rem' }}>
            <div className="step-icon" aria-hidden="true">
              <ClipboardList size={20} />
            </div>
            <p className="muted">{t.dashboard.empty}</p>
          </div>
        ) : (
          <div className="visit-list" style={{ marginTop: '1rem' }}>
            {filteredVisits.map((v) => (
              <article key={v.id} className="card visit-card">
                <div className="visit-top">
                  <div>
                    <div className="visit-title-row">
                      <h3>{v.patient}</h3>
                      <span className="type-chip">{v.visitType}</span>
                      {v.urgent && (
                        <span className="urgent-chip">
                          <AlertTriangle size={13} aria-hidden="true" />
                          <span>{t.dashboard.urgentBadge}</span>
                        </span>
                      )}
                    </div>
                    {isSupervisor && v.workerName && (
                      <p className="hint">
                        {t.dashboard.workerPrefix} {v.workerName}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-ghost-sm"
                    onClick={() => handleDelete(v.id)}
                    aria-label={`${t.dashboard.deleteBtn} ${v.patient}`}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>{t.dashboard.deleteBtn}</span>
                  </button>
                </div>

                <p className="visit-summary">{v.summary}</p>

                {v.followUpDate && (
                  <p className="visit-meta">
                    <CalendarClock size={15} aria-hidden="true" />
                    <span>
                      {t.dashboard.followUpPrefix} <strong>{v.followUpDate}</strong>
                    </span>
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {isSupervisor && (
        <section className="section">
          <h2>{t.dashboard.feedbackTitle}</h2>
          {feedback.length === 0 ? (
            <div className="card">
              <p className="muted">{t.dashboard.feedbackEmpty}</p>
            </div>
          ) : (
            <div className="visit-list">
              {feedback.map((fb) => (
                <article key={fb.id} className="card">
                  <h3>{fb.name}</h3>
                  <p>{fb.message}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
