import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

export default function NewVisit() {
  const { user, profile, loading } = useAuth();
  const { t } = usePreferences();

  const [patient, setPatient] = useState('');
  const [visitType, setVisitType] = useState(t.newVisit.visitTypes[0]);
  const [summary, setSummary] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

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

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaved(false);

    if (!patient.trim() || !summary.trim()) {
      setError(t.newVisit.errorRequired);
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, 'visits'), {
        workerId: user.uid,
        workerName: profile?.name || user.displayName || user.email || 'Worker',
        patient: patient.trim(),
        visitType: visitType.trim(),
        summary: summary.trim(),
        followUpDate: followUpDate ? followUpDate : null,
        urgent,
        createdAt: serverTimestamp(),
      });
      setPatient('');
      setSummary('');
      setFollowUpDate('');
      setUrgent(false);
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Failed to save visit.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page narrow">
      <section className="card">
        <h1>{t.newVisit.title}</h1>
        <p className="muted">{t.newVisit.subtitle}</p>

        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label htmlFor="visit-patient">{t.newVisit.patientLabel}</label>
            <input
              id="visit-patient"
              type="text"
              maxLength={120}
              value={patient}
              onChange={(e) => setPatient(e.target.value)}
              placeholder={t.newVisit.patientPlaceholder}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="visit-type">{t.newVisit.visitTypeLabel}</label>
            <select
              id="visit-type"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
            >
              {t.newVisit.visitTypes.map((vt) => (
                <option key={vt} value={vt}>
                  {vt}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="visit-summary">{t.newVisit.summaryLabel}</label>
            <textarea
              id="visit-summary"
              rows={4}
              maxLength={2000}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={t.newVisit.summaryPlaceholder}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="visit-followup">{t.newVisit.followUpLabel}</label>
            <input
              id="visit-followup"
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={urgent}
              onChange={(e) => setUrgent(e.target.checked)}
            />
            <span>{t.newVisit.urgentLabel}</span>
          </label>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {saved && (
            <div className="alert alert-success" role="status">
              {t.newVisit.savedMsg}{' '}
              <Link to="/dashboard" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                {t.newVisit.viewDashboard}
              </Link>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
            {saving ? t.newVisit.savingBtn : t.newVisit.saveBtn}
          </button>
        </form>
      </section>
    </div>
  );
}
