import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  Download,
  Trash2,
} from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { classifyVisitAlerts } from '../utils/alerts';
import { buildVisitsCsv } from '../utils/csv';
import { WarliEmptyHome } from '../components/heritage/WarliArt';
import { useStaggerList } from '../components/motion/GsapAnimations';

export default function Dashboard() {
  const { user, profile, loading } = useAuth();
  const { t } = usePreferences();

  const [visits, setVisits] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const listRef = useRef(null);
  const isSupervisor = profile?.role === 'supervisor';
  const todayStr = new Date().toISOString().slice(0, 10);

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
          if (Boolean(a.urgent) !== Boolean(b.urgent)) return a.urgent ? -1 : 1;
          const fa = a.followUpDate || '9999-12-31';
          const fb = b.followUpDate || '9999-12-31';
          if (fa !== fb) return fa.localeCompare(fb);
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
        (snap) => setFeedback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {}
      );
    }

    return () => {
      unsubVisits();
      unsubFeedback();
    };
  }, [user, isSupervisor]);

  const alerts = classifyVisitAlerts(visits, todayStr);
  useStaggerList(listRef, [visits.length, filter]);

  useEffect(() => {
    if (notifPermission === 'granted' && alerts.totalAlerts > 0 && typeof Notification !== 'undefined') {
      const parts = [];
      if (alerts.urgent.length) parts.push(`${alerts.urgent.length} urgent`);
      if (alerts.overdue.length) parts.push(`${alerts.overdue.length} overdue`);
      if (alerts.dueSoon.length) parts.push(`${alerts.dueSoon.length} due soon`);
      new Notification('ASHA Voice Alert', { body: `Active warnings: ${parts.join(', ')}.` });
    }
  }, [notifPermission, alerts.totalAlerts]);

  if (loading) {
    return (
      <div className="page">
        <div className="card">{t.loading}</div>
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

  const urgentCount = visits.filter((v) => v.urgent && !v.followUpDone).length;
  const followUpCount = visits.filter((v) => Boolean(v.followUpDate) && !v.followUpDone).length;
  const dueQueue = visits.filter((v) => !v.followUpDone && (v.urgent || Boolean(v.followUpDate)));

  const qLower = searchQuery.trim().toLowerCase();
  const filteredVisits = visits.filter((v) => {
    if (filter === 'urgent' && !(v.urgent && !v.followUpDone)) return false;
    if (filter === 'followup' && !(Boolean(v.followUpDate) && !v.followUpDone)) return false;
    if (qLower) {
      const hay = `${v.patient || ''} ${v.visitType || ''} ${v.summary || ''} ${v.workerName || ''}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  function handleExportCsv() {
    const csv = buildVisitsCsv(filteredVisits);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `asha-visits-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleToggleDone(visit) {
    try {
      await updateDoc(doc(db, 'visits', visit.id), { followUpDone: !visit.followUpDone });
    } catch (err) {
      setError(err.message || 'Could not update visit status.');
    }
  }

  async function handleDelete(id) {
    try {
      await deleteDoc(doc(db, 'visits', id));
    } catch (err) {
      setError(err.message || 'Could not delete visit.');
    }
  }

  async function handleEnableAlerts() {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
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
        <div className="hero-actions" style={{ marginTop: 0 }}>
          {notifPermission !== 'unsupported' && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleEnableAlerts}
              disabled={notifPermission === 'granted'}
            >
              <Bell size={17} aria-hidden="true" />
              <span>
                {notifPermission === 'granted' ? t.dashboard.alertsEnabled : t.dashboard.enableAlertsBtn}
              </span>
            </button>
          )}
          <Link to="/new-visit" className="btn btn-primary">
            + {t.nav.newVisit}
          </Link>
        </div>
      </section>

      {alerts.totalAlerts > 0 && (
        <section className="alert alert-error urgent-row" role="alert" aria-live="polite">
          <strong>{t.dashboard.warningTitle}:</strong>{' '}
          {alerts.urgent.length > 0 && `${alerts.urgent.length} ${t.dashboard.warningUrgent}`}
          {alerts.urgent.length > 0 && (alerts.overdue.length > 0 || alerts.dueSoon.length > 0) && ' · '}
          {alerts.overdue.length > 0 && `${alerts.overdue.length} ${t.dashboard.warningOverdue}`}
          {alerts.overdue.length > 0 && alerts.dueSoon.length > 0 && ' · '}
          {alerts.dueSoon.length > 0 && `${alerts.dueSoon.length} ${t.dashboard.warningDueSoon}`}
        </section>
      )}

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

      {fetching ? (
        <div className="card">{t.loading}</div>
      ) : visits.length === 0 ? (
        <section className="card empty-state">
          <WarliEmptyHome label={t.dashboard.warliEmptyAlt} />
          <p className="muted" style={{ marginTop: '0.75rem' }}>
            {t.dashboard.empty}
          </p>
        </section>
      ) : (
        <div className="dashboard-split">
          <section aria-label="Follow-ups due">
            <h2>{t.dashboard.filterFollowUp} ({dueQueue.length})</h2>
            {dueQueue.length === 0 ? (
              <div className="card">
                <p className="muted">{t.dashboard.empty}</p>
              </div>
            ) : (
              <div className="visit-list">
                {dueQueue.slice(0, 6).map((v) => {
                  const isOverdue = Boolean(v.followUpDate && v.followUpDate < todayStr);
                  return (
                    <article
                      key={`q-${v.id}`}
                      className={`card visit-card ${v.urgent ? 'urgent-row' : ''}`}
                    >
                      <div className="visit-title-row">
                        <h3>{v.patient}</h3>
                        {v.urgent && (
                          <span className="urgent-chip">
                            <AlertTriangle size={13} aria-hidden="true" />
                            <span>{t.dashboard.urgentBadge}</span>
                          </span>
                        )}
                        {isOverdue && (
                          <span className="urgent-chip">
                            <span>{t.dashboard.overdueBadge}</span>
                          </span>
                        )}
                      </div>
                      {v.followUpDate && (
                        <p className="visit-meta">
                          <CalendarClock size={14} aria-hidden="true" />
                          <span>{v.followUpDate}</span>
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section aria-label="All visits">
            <div className="dashboard-toolbar">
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

              <div className="toolbar-actions" role="search">
                <input
                  type="search"
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.dashboard.searchPlaceholder}
                  aria-label={t.dashboard.searchPlaceholder}
                />
                {filteredVisits.length > 0 && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCsv}>
                    <Download size={15} aria-hidden="true" />
                    <span>{t.dashboard.exportCsvBtn}</span>
                  </button>
                )}
              </div>
            </div>

            {error && (
              <div className="alert alert-error" role="alert" style={{ marginTop: '1rem' }}>
                {error}
              </div>
            )}

            <div ref={listRef} className="visit-list" style={{ marginTop: '1rem' }}>
              {filteredVisits.map((v) => {
                const isOverdue = Boolean(v.followUpDate && v.followUpDate < todayStr && !v.followUpDone);
                return (
                  <article
                    key={v.id}
                    className={`card visit-card ${v.urgent && !v.followUpDone ? 'urgent-row' : ''}`}
                  >
                    <div className="visit-top">
                      <div>
                        <div className="visit-title-row">
                          <h3>{v.patient}</h3>
                          <span className="type-chip">{v.visitType}</span>
                          {v.urgent && !v.followUpDone && (
                            <span className="urgent-chip">
                              <AlertTriangle size={13} aria-hidden="true" />
                              <span>{t.dashboard.urgentBadge}</span>
                            </span>
                          )}
                          {isOverdue && (
                            <span className="urgent-chip">
                              <span>{t.dashboard.overdueBadge}</span>
                            </span>
                          )}
                          {v.followUpDone && <span className="role-chip">{t.dashboard.doneBadge}</span>}
                        </div>
                        {isSupervisor && v.workerName && (
                          <p className="hint">
                            {t.dashboard.workerPrefix} {v.workerName}
                          </p>
                        )}
                      </div>
                      <div className="nav-controls">
                        <button
                          type="button"
                          className="btn-ghost-sm"
                          onClick={() => handleToggleDone(v)}
                        >
                          <CheckCircle2 size={15} aria-hidden="true" />
                          <span>{v.followUpDone ? t.dashboard.reopenBtn : t.dashboard.markDoneBtn}</span>
                        </button>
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
                );
              })}
            </div>
          </section>
        </div>
      )}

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
