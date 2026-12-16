import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { AlertTriangle } from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { SaveTickButton } from '../components/motion/GsapAnimations';

const DRAFT_KEY = 'asha_visit_draft_v1';
const REVIEW_STORAGE_KEY = 'asha_pending_review_v1';

export default function DraftReview() {
  const { id } = useParams();
  const { user, profile, loading } = useAuth();
  const { t } = usePreferences();
  const navigate = useNavigate();

  const [audioUrl, setAudioUrl] = useState('');
  const [patient, setPatient] = useState('');
  const [visitType, setVisitType] = useState(t.newVisit.visitTypes[0]);
  const [summary, setSummary] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(REVIEW_STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (!id || d.id === id) {
        if (d.audioUrl) setAudioUrl(d.audioUrl);
        if (d.patient) setPatient(d.patient);
        if (d.visitType) setVisitType(d.visitType);
        if (d.summary) setSummary(d.summary);
        if (d.followUpDate) setFollowUpDate(d.followUpDate);
        if (typeof d.urgent === 'boolean') setUrgent(d.urgent);
      }
    } catch {
      // ignore storage errors
    }
  }, [id]);

  if (loading) {
    return (
      <div className="page review-col">
        <div className="card">{t.loading}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page review-col">
        <section className="card">
          <h1>{t.newVisit.draftHeading}</h1>
          <p className="muted">{t.newVisit.loginPrompt}</p>
          <Link to="/login" className="btn btn-primary">
            {t.nav.login}
          </Link>
        </section>
      </div>
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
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
        followUpDate: followUpDate || null,
        urgent,
        followUpDone: false,
        createdAt: serverTimestamp(),
      });
      localStorage.removeItem(DRAFT_KEY);
      sessionStorage.removeItem(REVIEW_STORAGE_KEY);
      setSaved(true);
      setTimeout(() => navigate('/dashboard'), 450);
    } catch (err) {
      setError(err.message || 'No internet signal right now. Your note is saved on this phone.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page review-col">
      <section className="card">
        <h1>{t.newVisit.draftHeading}</h1>

        {audioUrl && (
          <div className="field" style={{ marginTop: '0.75rem' }}>
            <label htmlFor="review-audio">{t.newVisit.audioPreviewLabel}</label>
            <audio id="review-audio" controls src={audioUrl} style={{ width: '100%' }} />
          </div>
        )}

        <form onSubmit={handleSave} className="form">
          <div className="field">
            <label htmlFor="rev-patient">{t.newVisit.patientLabel}</label>
            <input
              id="rev-patient"
              type="text"
              maxLength={120}
              value={patient}
              onChange={(e) => setPatient(e.target.value)}
              placeholder={t.newVisit.patientPlaceholder}
              required
            />
          </div>

          <div className="field-pair">
            <div className="field">
              <label htmlFor="rev-type">{t.newVisit.visitTypeLabel}</label>
              <select
                id="rev-type"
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
              <label htmlFor="rev-followup">{t.newVisit.followUpLabel}</label>
              <input
                id="rev-followup"
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="rev-summary">{t.newVisit.summaryLabel}</label>
            <textarea
              id="rev-summary"
              rows={4}
              maxLength={2000}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
            />
          </div>

          <label className={`checkbox-row ${urgent ? 'urgent-row' : ''}`}>
            <input
              type="checkbox"
              checked={urgent}
              onChange={(e) => setUrgent(e.target.checked)}
            />
            {urgent && <AlertTriangle size={16} aria-hidden="true" />}
            <span>{t.newVisit.urgentLabel}</span>
          </label>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="review-actions">
            <SaveTickButton
              label={saving ? t.newVisit.savingBtn : t.newVisit.saveBtn}
              savedLabel="Visit saved"
              disabled={saving || saved}
              saved={saved}
            />
            <Link to="/new-visit" className="btn btn-secondary">
              {t.newVisit.recordAgainBtn}
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}
