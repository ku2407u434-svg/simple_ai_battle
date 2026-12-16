import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { usePreferences } from '../context/PreferencesContext';
import { WarliContactFigure } from '../components/heritage/WarliArt';

export default function Contact() {
  const { t } = usePreferences();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitted(false);

    if (!name.trim() || !message.trim()) {
      setError(t.contact.errorRequired);
      return;
    }

    setSending(true);
    try {
      await addDoc(collection(db, 'feedback'), {
        name: name.trim(),
        message: message.trim(),
        createdAt: serverTimestamp(),
      });
      setName('');
      setMessage('');
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Could not send feedback.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="page contact-col">
      <section className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <WarliContactFigure label={t.dashboard.contactWarliAlt} />
          <div>
            <h1>{t.contact.title}</h1>
            <p className="muted">{t.contact.subtitle}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="field">
            <label htmlFor="contact-name">{t.contact.nameLabel}</label>
            <input
              id="contact-name"
              type="text"
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="contact-msg">{t.contact.messageLabel}</label>
            <textarea
              id="contact-msg"
              rows={4}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {submitted && (
            <div className="alert alert-success" role="status">
              {t.contact.savedNotice}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? t.contact.sendingBtn : t.contact.submitBtn}
          </button>
        </form>
      </section>
    </div>
  );
}
