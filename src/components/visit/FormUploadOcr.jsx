import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Download, FileText, Plus, Upload } from 'lucide-react';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import SikkuKolamSvg from '../heritage/SikkuKolamSvg';

export default function FormUploadOcr() {
  const { user, profile } = useAuth();

  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState('');
  const [previewImg, setPreviewImg] = useState('');
  const [parsedForm, setParsedForm] = useState(null);
  const [fields, setFields] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [exporting, setExporting] = useState('');

  async function uploadAndParse(file) {
    setError('');
    setSaved(false);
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
        <label htmlFor="ocr-file-input">Upload form (JPG, PNG, PDF, DOCX)</label>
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
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={addBlankField}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Add field</span>
              </button>
            </div>

            {fields.map((f, idx) => (
              <div key={f.id + idx} className="field">
                <label htmlFor={`ocr-field-${idx}`}>{f.label}</label>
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
              </div>
            ))}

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
