import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Mic, Sparkles, Square } from 'lucide-react';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

const DRAFT_KEY = 'asha_visit_draft_v1';

const SAMPLE_NOTES = {
  gu: 'મીનાબેન, ૭મો મહિનો ગર્ભાવસ્થા, લોહીનું દબાણ થોડું વધારે છે અને ચક્કર આવે છે. આયર્ન ગોળીઓ આપી છે. આવતા અઠવાડિયે તરત ફોલો-અપ જરૂરી છે.',
  hi: 'रेखा देवी, प्रसव के बाद 5वां दिन, हल्का बुखार और कमजोरी है। आयरन की गोली दी और 3 दिन बाद दोबारा जांच के लिए कहा।',
  en: 'Kavitaben, 6th month pregnancy, mild dizziness and low hemoglobin. Gave iron tablets, urgent follow-up in 3 days.',
};

export default function NewVisit() {
  const { user, profile, loading } = useAuth();
  const { lang, t } = usePreferences();

  const [speechLang, setSpeechLang] = useState(lang);
  const [rawNote, setRawNote] = useState('');
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [structuring, setStructuring] = useState(false);

  const [patient, setPatient] = useState('');
  const [visitType, setVisitType] = useState(t.newVisit.visitTypes[0]);
  const [summary, setSummary] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [urgent, setUrgent] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  useEffect(() => {
    setSpeechLang(lang);
  }, [lang]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.rawNote || d.patient || d.summary) {
        if (d.rawNote) setRawNote(d.rawNote);
        if (d.patient) setPatient(d.patient);
        if (d.visitType) setVisitType(d.visitType);
        if (d.summary) setSummary(d.summary);
        if (d.followUpDate) setFollowUpDate(d.followUpDate);
        if (typeof d.urgent === 'boolean') setUrgent(d.urgent);
        setDraftRestored(true);
      }
    } catch {
      // ignore corrupted local draft
    }
  }, []);

  useEffect(() => {
    if (!rawNote && !patient && !summary && !followUpDate && !urgent) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ rawNote, patient, visitType, summary, followUpDate, urgent })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [rawNote, patient, visitType, summary, followUpDate, urgent]);

  if (loading) {
    return (
      <div className="page narrow">
        <div className="card">{t.loading}</div>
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

  async function runStructuring(noteText) {
    const text = noteText.trim();
    if (!text) return;
    setError('');
    setStructuring(true);
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/structure', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ note: text, language: speechLang }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'AI structuring failed.');

      const r = data.record;
      setPatient(r.patient || '');
      if (r.visitType) setVisitType(r.visitType);
      setSummary(r.summary || text);
      setFollowUpDate(r.followUpDate || '');
      setUrgent(Boolean(r.urgent));
    } catch (err) {
      setError(err.message || 'Could not structure note.');
    } finally {
      setStructuring(false);
    }
  }

  async function handleStartRecording() {
    setError('');
    setSaved(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (!blob.size) return;

        setAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });

        setTranscribing(true);
        try {
          const idToken = await user.getIdToken();
          const form = new FormData();
          form.append('audio', blob, 'visit-note.webm');
          form.append('language', speechLang);

          const resp = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { Authorization: `Bearer ${idToken}` },
            body: form,
          });
          const data = await resp.json();
          if (!resp.ok) throw new Error(data.error || 'Transcription failed.');

          const transcript = (data.text || '').trim();
          setRawNote(transcript);
          if (transcript) {
            await runStructuring(transcript);
          }
        } catch (err) {
          setError(err.message || 'Audio transcription failed.');
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch (err) {
      setError(err.message || 'Microphone permission denied or unavailable.');
    }
  }

  function handleStopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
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
      setRawNote('');
      setPatient('');
      setSummary('');
      setFollowUpDate('');
      setUrgent(false);
      setDraftRestored(false);
      localStorage.removeItem(DRAFT_KEY);
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Failed to save visit.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <section className="page-header">
        <div>
          <h1>{t.newVisit.title}</h1>
          <p className="muted">{t.newVisit.subtitle}</p>
        </div>
        {draftRestored && (
          <div className="alert alert-success" role="status" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <span>{t.newVisit.draftRestored}</span>
            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => {
                localStorage.removeItem(DRAFT_KEY);
                setRawNote('');
                setPatient('');
                setSummary('');
                setFollowUpDate('');
                setUrgent(false);
                setDraftRestored(false);
              }}
            >
              {t.newVisit.clearDraft}
            </button>
          </div>
        )}
      </section>

      <div className="visit-workspace">
        <section className="card">
          <div className="form" style={{ marginTop: 0 }}>
            <div className="field">
              <label htmlFor="speech-lang">{t.newVisit.speechLangLabel}</label>
              <select
                id="speech-lang"
                value={speechLang}
                onChange={(e) => setSpeechLang(e.target.value)}
              >
                <option value="gu">ગુજરાતી (Gujarati)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="hero-actions" style={{ marginTop: 0 }}>
              {!recording ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleStartRecording}
                  disabled={transcribing || structuring}
                >
                  <Mic size={18} aria-hidden="true" />
                  <span>{t.newVisit.recordBtn}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleStopRecording}
                >
                  <Square size={16} aria-hidden="true" />
                  <span>{t.newVisit.stopBtn}</span>
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setRawNote(SAMPLE_NOTES[speechLang] || SAMPLE_NOTES.en)}
                disabled={recording || transcribing}
              >
                {t.newVisit.sampleBtn}
              </button>
            </div>

            {(transcribing || structuring) && (
              <p className="hint" role="status">
                {transcribing ? t.newVisit.transcribing : t.newVisit.structuring}
              </p>
            )}

            {audioUrl && (
              <div className="field">
                <label htmlFor="audio-preview">{t.newVisit.audioPreviewLabel}</label>
                <audio id="audio-preview" controls src={audioUrl} style={{ width: '100%' }} />
              </div>
            )}

            <div className="field">
              <label htmlFor="raw-note">{t.newVisit.rawNoteLabel}</label>
              <textarea
                id="raw-note"
                rows={5}
                maxLength={4000}
                value={rawNote}
                onChange={(e) => setRawNote(e.target.value)}
                placeholder={t.newVisit.rawNotePlaceholder}
              />
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => runStructuring(rawNote)}
              disabled={!rawNote.trim() || structuring || transcribing}
            >
              <Sparkles size={17} aria-hidden="true" />
              <span>{structuring ? t.newVisit.structuring : t.newVisit.structureBtn}</span>
            </button>
          </div>
        </section>

        <section className="card">
          <h2>{t.newVisit.draftHeading}</h2>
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
    </div>
  );
}
