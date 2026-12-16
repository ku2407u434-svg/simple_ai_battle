import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Mic, RotateCcw, Square } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import LiveWaveform from '../components/audio/LiveWaveform';
import SikkuKolamSvg from '../components/heritage/SikkuKolamSvg';
import FormUploadOcr from '../components/visit/FormUploadOcr';

const DRAFT_KEY = 'asha_visit_draft_v1';
const REVIEW_STORAGE_KEY = 'asha_pending_review_v1';

const SAMPLE_NOTES = {
  gu: 'મીનાબેન, ૭મો મહિનો ગર્ભાવસ્થા, લોહીનું દબાણ થોડું વધારે છે અને ચક્કર આવે છે. આયર્ન ગોળીઓ આપી છે. આવતા અઠવાડિયે તરત ફોલો-અપ જરૂરી છે.',
  hi: 'रेखा देवी, प्रसव के बाद 5वां दिन, हल्का बुखार और कमजोरी है। आयरन की गोली दी और 3 दिन बाद दोबारा जांच के लिए कहा।',
  en: 'Kavitaben, 6th month pregnancy, mild dizziness and low hemoglobin. Gave iron tablets, urgent follow-up in 3 days.',
};

function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function NewVisit() {
  const { user, loading } = useAuth();
  const { lang, t } = usePreferences();
  const navigate = useNavigate();
  const { recording, seconds, analyser, start, stop } = useVoiceRecorder();

  const [speechLang, setSpeechLang] = useState(lang);
  const [visitMode, setVisitMode] = useState('voice'); // 'voice' | 'form'
  const [rawNote, setRawNote] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [working, setWorking] = useState(false);
  const [failedMsg, setFailedMsg] = useState('');

  useEffect(() => {
    setSpeechLang(lang);
  }, [lang]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.rawNote) setRawNote(parsed.rawNote);
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  useEffect(() => {
    try {
      if (rawNote) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ rawNote }));
      }
    } catch {
      // ignore quota errors
    }
  }, [rawNote]);

  if (loading) {
    return (
      <div className="page visit-col">
        <div className="card">{t.loading}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page visit-col">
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

  const micState = working ? 'working' : recording ? 'recording' : failedMsg ? 'failed' : 'ready';

  async function processAudioBlob(blob) {
    setAudioUrl(URL.createObjectURL(blob));
    setWorking(true);
    setFailedMsg('');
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
      if (!resp.ok) throw new Error(data.error || t.newVisit.micFailed);

      const text = (data.text || '').trim();
      if (!text) {
        setFailedMsg(t.newVisit.micFailed);
      } else {
        setRawNote(text);
      }
    } catch (err) {
      setFailedMsg(err.message || t.newVisit.micFailed);
    } finally {
      setWorking(false);
    }
  }

  function handleMicClick() {
    if (working) return;
    if (recording) {
      stop();
      return;
    }
    setFailedMsg('');
    start(processAudioBlob, () => {
      setFailedMsg(
        'Microphone access is blocked. Allow microphone permission in your browser bar, or type the note below.'
      );
    });
  }

  async function handleMakeRecord() {
    const note = rawNote.trim();
    if (!note || working) return;
    setWorking(true);
    setFailedMsg('');

    let structured = {
      patient: '',
      visitType: t.newVisit.visitTypes[0],
      summary: note,
      followUpDate: '',
      urgent: false,
    };

    try {
      const idToken = await user.getIdToken();
      const resp = await fetch('/api/structure', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ note, language: speechLang }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.record) {
          structured = {
            patient: data.record.patient || '',
            visitType: data.record.visitType || t.newVisit.visitTypes[0],
            summary: data.record.summary || note,
            followUpDate: data.record.followUpDate || '',
            urgent: Boolean(data.record.urgent),
          };
        }
      }
    } catch {
      // Fallback: keep raw note in summary so worker can still review and save
    } finally {
      setWorking(false);
    }

    const draftId = String(Date.now());
    sessionStorage.setItem(
      REVIEW_STORAGE_KEY,
      JSON.stringify({ id: draftId, rawNote: note, audioUrl, ...structured })
    );
    navigate(`/review/${draftId}`);
  }

  const micLabel =
    micState === 'recording'
      ? t.newVisit.stopBtn
      : micState === 'working'
        ? t.newVisit.structuring
        : t.newVisit.recordBtn;

  return (
    <div className="page visit-col">
      <section className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
          <h1 style={{ margin: 0 }}>{t.newVisit.title}</h1>
          <div className="segmented" role="tablist" aria-label="Visit entry mode">
            <button
              type="button"
              role="tab"
              aria-selected={visitMode === 'voice'}
              className={visitMode === 'voice' ? 'active' : ''}
              onClick={() => setVisitMode('voice')}
            >
              Voice / Note
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={visitMode === 'form'}
              className={visitMode === 'form' ? 'active' : ''}
              onClick={() => setVisitMode('form')}
            >
              Upload Form (OCR)
            </button>
          </div>
        </div>
        <p className="muted" style={{ marginTop: '0.5rem' }}>{t.newVisit.subtitle}</p>

        {visitMode === 'form' ? (
          <FormUploadOcr />
        ) : (
          <>

        <div className="field" style={{ marginTop: '1rem' }}>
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

        <div className="mic-stage">
          <button
            type="button"
            className="mic-hero-btn"
            data-state={micState}
            aria-disabled={working}
            aria-label={micLabel}
            onClick={handleMicClick}
          >
            {micState === 'recording' ? (
              <Square size={32} aria-hidden="true" />
            ) : micState === 'working' ? (
              <SikkuKolamSvg />
            ) : micState === 'failed' ? (
              <RotateCcw size={32} aria-hidden="true" />
            ) : (
              <Mic size={36} aria-hidden="true" />
            )}
          </button>

          <div role="status" aria-live="polite" aria-atomic="true" className="mic-status-label">
            {micLabel}
          </div>

          {micState === 'recording' && (
            <>
              <div role="timer" aria-live="off" className="mic-timer">
                {formatClock(seconds)}
              </div>
              <LiveWaveform analyser={analyser} active={recording} />
            </>
          )}
        </div>

        {failedMsg && (
          <div className="alert alert-error" role="alert" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <AlertTriangle size={18} aria-hidden="true" />
            <span>{failedMsg}</span>
          </div>
        )}

        <div className="field" style={{ marginTop: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
            <label htmlFor="raw-note">{t.newVisit.rawNoteLabel}</label>
            <button
              type="button"
              className="inline-link"
              style={{ background: 'none', border: 0, cursor: 'pointer', font: 'inherit', fontSize: 'var(--text-sm)' }}
              onClick={() => setRawNote(SAMPLE_NOTES[speechLang] || SAMPLE_NOTES.en)}
            >
              {t.newVisit.sampleBtn}
            </button>
          </div>
          <textarea
            id="raw-note"
            rows={4}
            maxLength={4000}
            value={rawNote}
            onChange={(e) => setRawNote(e.target.value)}
            placeholder={t.newVisit.rawNotePlaceholder}
          />
        </div>

        <div style={{ marginTop: '1.25rem' }}>
          <button
            type="button"
            className={rawNote.trim() ? 'btn btn-primary btn-full' : 'btn btn-secondary btn-full'}
            disabled={!rawNote.trim() || working || recording}
            onClick={handleMakeRecord}
          >
            {t.newVisit.makeRecordBtn}
          </button>
        </div>
          </>
        )}
      </section>
    </div>
  );
}
