import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Download, FileText, Mic, Plus, Sparkles, Square, Upload } from 'lucide-react';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import LiveWaveform from '../audio/LiveWaveform';
import SikkuKolamSvg from '../heritage/SikkuKolamSvg';

const SAMPLE_VOICE_NOTES = {
  gu: 'દર્દીનું નામ રેખાબેન પટેલ, ઉંમર ૨૬ વર્ષ, ગામ આણંદ, ગર્ભાવસ્થા ૭મો મહિનો, બીપી ૧૫૦/૯૫ વધારે છે, હિમોગ્લોબિન ૯.૮, આયર્ન ગોળીઓ આપી, માથાનો દુખાવો છે, ૩ દિવસ પછી ફોલો-અપ.',
  hi: 'मरीज़ का नाम रेखाबेन पटेल, उम्र 26 साल, गांव आनंद, गर्भावस्था 7वां महीना, बीपी 150/95, हीमोग्लोबिन 9.8, आयरन की गोली दी, सिरदर्द और कमजोरी है, 3 दिन बाद फॉलो-अप।',
  en: 'Patient name Rekhaben Patel, age 26, village Anand, pregnancy month 7, BP 150/95, hemoglobin 9.8, iron tablets given Yes, symptoms mild headache, follow-up in 3 days.',
};

function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function FormUploadOcr() {
  const { user, profile } = useAuth();
  const { lang } = usePreferences();
  const { recording, seconds, analyser, start, stop } = useVoiceRecorder();

  const [speechLang, setSpeechLang] = useState(lang);
  const [parsing, setParsing] = useState(false);
  const [voiceWorking, setVoiceWorking] = useState(false);
  const [activeMicTarget, setActiveMicTarget] = useState(null); // 'all' | fieldIndex
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [highlightedIds, setHighlightedIds] = useState(() => new Set());

  const [error, setError] = useState('');
  const [previewImg, setPreviewImg] = useState('');
  const [parsedForm, setParsedForm] = useState(null);
  const [fields, setFields] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [exporting, setExporting] = useState('');

  useEffect(() => {
    setSpeechLang(lang);
  }, [lang]);

  function flashHighlights(ids) {
    setHighlightedIds(new Set(ids));
    setTimeout(() => setHighlightedIds(new Set()), 2200);
  }

  async function uploadAndParse(file) {
    setError('');
    setSaved(false);
    setVoiceTranscript('');
    setParsing(true);

    if (file.type.startsWith('image/')) {
      setPreviewImg(URL.createObjectURL(file));
    } else {
      setPreviewImg('');
    }

    try {
      const idToken = await user.getIdToken();
      const formData = new FormData();
      formData.append('file', file);

      const resp = await fetch('/api/ocr/parse-form', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
        body: formData,
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not parse uploaded form.');

      setParsedForm(data);
      setFields(Array.isArray(data.fields) ? data.fields : []);
    } catch (err) {
      setError(err.message || 'Could not parse uploaded form.');
    } finally {
      setParsing(false);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (file) uploadAndParse(file);
  }

  async function loadSample(sampleName, mimeType) {
    setError('');
    try {
      const resp = await fetch(`/samples/${sampleName}`);
      if (!resp.ok) throw new Error('Sample file not found.');
      const blob = await resp.blob();
      const file = new File([blob], sampleName, { type: mimeType });
      await uploadAndParse(file);
    } catch (err) {
      setError(err.message || 'Could not load sample form.');
    }
  }

  function updateFieldValue(index, value) {
    setFields((prev) => prev.map((f, i) => (i === index ? { ...f, value } : f)));
  }

  function addBlankField() {
    setFields((prev) => [
      ...prev,
      {
        id: `custom_${Date.now()}`,
        label: `Extra Field ${prev.length + 1}`,
        type: 'text',
        value: '',
        required: false,
      },
    ]);
  }

  // Mode A: One-Shot Whole-Form Voice Auto-Fill
  async function fillEntireFormFromAudioOrText({ blob, transcriptText }) {
    if (!fields.length) return;
    setError('');
    setVoiceWorking(true);
    try {
      const idToken = await user.getIdToken();
      const formData = new FormData();
      if (blob) formData.append('audio', blob, 'form-voice.webm');
      if (transcriptText) formData.append('transcript', transcriptText);
      formData.append('language', speechLang);
      formData.append('fields', JSON.stringify(fields));

      const resp = await fetch('/api/ocr/fill-form-from-voice', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
        body: formData,
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not map voice to form blanks.');

      if (data.transcript) setVoiceTranscript(data.transcript);
      const values = data.values || {};
      const updatedIds = [];

      setFields((prev) =>
        prev.map((f) => {
          if (values[f.id] !== undefined && values[f.id] !== null && String(values[f.id]).trim() !== '') {
            updatedIds.push(f.id);
            return { ...f, value: String(values[f.id]) };
          }
          return f;
        })
      );
      flashHighlights(updatedIds);
    } catch (err) {
      setError(err.message || 'Voice-to-form auto-fill failed.');
    } finally {
      setVoiceWorking(false);
      setActiveMicTarget(null);
    }
  }

  // Mode B: Per-Field Inline Voice Dictation
  async function fillSingleFieldFromAudio(blob, fieldIndex) {
    setError('');
    setVoiceWorking(true);
    try {
      const idToken = await user.getIdToken();
      const formData = new FormData();
      formData.append('audio', blob, `field-${fieldIndex}.webm`);
      formData.append('language', speechLang);

      const resp = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
        body: formData,
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not transcribe field audio.');

      const text = (data.text || '').trim();
      if (!text) return;

      const target = fields[fieldIndex];
      let nextVal = text;
      if (target?.type === 'number') {
        const digits = text.match(/\d+(?:\.\d+)?/);
        if (digits) nextVal = digits[0];
      } else if (target?.type === 'select' && Array.isArray(target.options)) {
        const match = target.options.find((o) => text.toLowerCase().includes(o.toLowerCase()));
        if (match) nextVal = match;
      } else if (target?.value) {
        nextVal = `${target.value} ${text}`.trim();
      }

      updateFieldValue(fieldIndex, nextVal);
      if (target?.id) flashHighlights([target.id]);
    } catch (err) {
      setError(err.message || 'Field voice dictation failed.');
    } finally {
      setVoiceWorking(false);
      setActiveMicTarget(null);
    }
  }

  function handleWholeFormMic() {
    if (voiceWorking) return;
    if (recording && activeMicTarget === 'all') {
      stop();
      return;
    }
    if (recording) return;

    setActiveMicTarget('all');
    start(
      (blob) => fillEntireFormFromAudioOrText({ blob }),
      () => {
        setActiveMicTarget(null);
        setError('Microphone access is blocked. Allow permission in your browser bar or use Sample Voice.');
      }
    );
  }

  function handleFieldMic(fieldIndex) {
    if (voiceWorking) return;
    if (recording && activeMicTarget === fieldIndex) {
      stop();
      return;
    }
    if (recording) return;

    setActiveMicTarget(fieldIndex);
    start(
      (blob) => fillSingleFieldFromAudio(blob, fieldIndex),
      () => {
        setActiveMicTarget(null);
        setError('Microphone access is blocked. Allow permission in your browser bar.');
      }
    );
  }

  async function handleSaveToVisits(e) {
    e.preventDefault();
    if (!parsedForm || fields.length === 0) return;
    setError('');
    setSaving(true);
    try {
      const patientField = fields.find((f) => /patient|name/i.test(f.label));
      const followUpField = fields.find((f) => /follow/i.test(f.label));
      const dangerField = fields.find((f) => /danger|symptom|urgent/i.test(f.label));

      const summary = fields
        .filter((f) => String(f.value || '').trim())
        .map((f) => `${f.label}: ${f.value}`)
        .join(' · ')
        .slice(0, 1950);

      await addDoc(collection(db, 'visits'), {
        workerId: user.uid,
        workerName: profile?.name || user.displayName || user.email || 'Worker',
        patient: String(patientField?.value || parsedForm.form_title || 'Form Visit').slice(0, 120),
        visitType: String(parsedForm.form_title || 'ANC Form').slice(0, 80),
        summary: summary || 'Filled form saved.',
        followUpDate:
          followUpField?.value && /^\d{4}-\d{2}-\d{2}$/.test(followUpField.value)
            ? followUpField.value
            : null,
        urgent: Boolean(dangerField?.value && String(dangerField.value).trim().length > 2),
        followUpDone: false,
        createdAt: serverTimestamp(),
      });
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Could not save form to visits.');
    } finally {
      setSaving(false);
    }
  }

  async function handleExport(format) {
    if (!parsedForm || fields.length === 0) return;
    setError('');
    setExporting(format);
    try {
      const idToken = await user.getIdToken();
      const resp = await fetch(`/api/ocr/export/${format}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          form_title: parsedForm.form_title,
          fields,
          worker_name: profile?.name || user.displayName || user.email || 'ASHA Worker',
        }),
      });
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.error || `Export ${format.toUpperCase()} failed.`);
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `asha-filled-form.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || `Could not export ${format.toUpperCase()}.`);
    } finally {
      setExporting('');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
      <div className="field">
        <label htmlFor="ocr-file-input">1. Upload form (JPG, PNG, PDF, DOCX)</label>
        <label
          htmlFor="ocr-file-input"
          className="btn btn-secondary btn-full"
          style={{ cursor: 'pointer' }}
        >
          <Upload size={18} aria-hidden="true" />
          <span>Choose JPG, PNG, PDF, or DOCX</span>
        </label>
        <input
          id="ocr-file-input"
          type="file"
          accept="image/*,.pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>

      <div className="hero-actions" style={{ marginTop: 0 }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => loadSample('sample-anc-form.pdf', 'application/pdf')}
          disabled={parsing}
        >
          <FileText size={15} aria-hidden="true" />
          <span>Load Sample PDF</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() =>
            loadSample(
              'sample-anc-form.docx',
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            )
          }
          disabled={parsing}
        >
          <FileText size={15} aria-hidden="true" />
          <span>Load Sample DOCX</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => loadSample('sample-anc-form.png', 'image/png')}
          disabled={parsing}
        >
          <FileText size={15} aria-hidden="true" />
          <span>Load Sample Image</span>
        </button>
      </div>

      {parsing && (
        <div
          role="status"
          aria-live="polite"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0' }}
        >
          <span style={{ color: 'var(--color-red)' }}>
            <SikkuKolamSvg />
          </span>
          <span className="muted">Reading document &amp; detecting blanks…</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {parsedForm && !parsing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.5rem' }}>
          {/* Mode A: Whole-Form Voice Auto-Fill Bar */}
          <div className="voice-autofill-bar">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.05rem' }}>2. Speak to fill blanks</h2>
                <p className="hint" style={{ margin: '0.15rem 0 0' }}>
                  Speak all patient details at once, or tap the mic inside any field below.
                </p>
              </div>
              <select
                aria-label="Voice form fill language"
                value={speechLang}
                onChange={(e) => setSpeechLang(e.target.value)}
                className="search-input"
              >
                <option value="gu">ગુજરાતી</option>
                <option value="hi">हिन्दी</option>
                <option value="en">English</option>
              </select>
            </div>

            <div className="hero-actions" style={{ marginTop: '0.75rem' }}>
              <button
                type="button"
                className={recording && activeMicTarget === 'all' ? 'btn btn-danger' : 'btn btn-primary'}
                onClick={handleWholeFormMic}
                disabled={voiceWorking || (recording && activeMicTarget !== 'all')}
              >
                {recording && activeMicTarget === 'all' ? (
                  <>
                    <Square size={16} aria-hidden="true" />
                    <span>Tap to stop ({formatClock(seconds)})</span>
                  </>
                ) : (
                  <>
                    <Mic size={18} aria-hidden="true" />
                    <span>Speak to Fill Entire Form</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={voiceWorking || recording}
                onClick={() =>
                  fillEntireFormFromAudioOrText({
                    transcriptText: SAMPLE_VOICE_NOTES[speechLang] || SAMPLE_VOICE_NOTES.en,
                  })
                }
              >
                <Sparkles size={15} aria-hidden="true" />
                <span>Test Sample Voice</span>
              </button>
            </div>

            {recording && activeMicTarget === 'all' && (
              <div style={{ marginTop: '0.75rem' }}>
                <LiveWaveform analyser={analyser} active={recording} />
              </div>
            )}

            {voiceWorking && (
              <div
                role="status"
                aria-live="polite"
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.75rem' }}
              >
                <span style={{ color: 'var(--color-red)' }}>
                  <SikkuKolamSvg />
                </span>
                <span className="muted">Mapping spoken note into form blanks…</span>
              </div>
            )}

            {voiceTranscript && (
              <p className="hint" style={{ marginTop: '0.65rem' }}>
                <strong>Heard:</strong> “{voiceTranscript}”
              </p>
            )}
          </div>

          <div className="card" style={{ padding: '1rem' }}>
            <p className="hint" style={{ marginBottom: '0.5rem' }}>
              Document preview ({parsedForm.source_file_type?.toUpperCase()})
            </p>
            {previewImg ? (
              <img
                src={previewImg}
                alt="Uploaded form preview"
                style={{ width: '100%', borderRadius: '14px', maxHeight: '260px', objectFit: 'contain' }}
              />
            ) : parsedForm.preview_html ? (
              <div
                style={{ fontSize: '0.88rem', maxHeight: '220px', overflowY: 'auto' }}
                dangerouslySetInnerHTML={{ __html: parsedForm.preview_html }}
              />
            ) : (
              <pre
                style={{
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.82rem',
                  maxHeight: '200px',
                  overflowY: 'auto',
                  color: 'var(--color-text-muted)',
                }}
              >
                {parsedForm.raw_text}
              </pre>
            )}
          </div>

          <form onSubmit={handleSaveToVisits} className="form" style={{ marginTop: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <h2>{parsedForm.form_title}</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addBlankField}>
                <Plus size={15} aria-hidden="true" />
                <span>Add field</span>
              </button>
            </div>

            {fields.map((f, idx) => {
              const isFieldRecording = recording && activeMicTarget === idx;
              const isFlashed = highlightedIds.has(f.id);
              return (
                <div key={f.id + idx} className="field">
                  <label htmlFor={`ocr-field-${idx}`}>{f.label}</label>
                  <div className={`input-with-mic ${isFlashed ? 'field-filled-flash' : ''}`}>
                    {f.type === 'textarea' ? (
                      <textarea
                        id={`ocr-field-${idx}`}
                        rows={3}
                        value={f.value}
                        onChange={(e) => updateFieldValue(idx, e.target.value)}
                      />
                    ) : f.type === 'select' && Array.isArray(f.options) && f.options.length > 0 ? (
                      <select
                        id={`ocr-field-${idx}`}
                        value={f.value}
                        onChange={(e) => updateFieldValue(idx, e.target.value)}
                      >
                        <option value="">Select…</option>
                        {f.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`ocr-field-${idx}`}
                        type={f.type === 'number' || f.type === 'date' ? f.type : 'text'}
                        value={f.value}
                        onChange={(e) => updateFieldValue(idx, e.target.value)}
                      />
                    )}
                    <button
                      type="button"
                      className={`inline-mic-btn ${isFieldRecording ? 'recording' : ''}`}
                      aria-label={isFieldRecording ? `Stop dictating ${f.label}` : `Speak ${f.label}`}
                      onClick={() => handleFieldMic(idx)}
                      disabled={voiceWorking || (recording && activeMicTarget !== idx)}
                    >
                      {isFieldRecording ? <Square size={15} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              );
            })}

            {saved && (
              <div className="alert alert-success" role="status">
                Form saved to your visits.{' '}
                <Link to="/dashboard" className="inline-link">
                  Open Dashboard
                </Link>
              </div>
            )}

            <div className="hero-actions" style={{ marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save to Records'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleExport('pdf')}
                disabled={Boolean(exporting)}
              >
                <Download size={16} aria-hidden="true" />
                <span>{exporting === 'pdf' ? 'Exporting…' : 'Download Filled PDF'}</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleExport('docx')}
                disabled={Boolean(exporting)}
              >
                <Download size={16} aria-hidden="true" />
                <span>{exporting === 'docx' ? 'Exporting…' : 'Download Filled DOCX'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
