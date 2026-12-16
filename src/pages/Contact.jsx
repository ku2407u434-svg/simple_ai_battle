import { useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';

export default function Contact() {
  const { t } = usePreferences();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="page narrow">
      <section className="card">
        <h1>{t.contact.title}</h1>
        <p className="muted">{t.contact.subtitle}</p>

        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label htmlFor="contact-name">{t.contact.nameLabel}</label>
            <input
              id="contact-name"
              type="text"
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
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          {submitted && (
            <div className="alert alert-success" role="status">
              {t.contact.savedNotice}
            </div>
          )}

          <button type="submit" className="btn btn-primary">
            {t.contact.submitBtn}
          </button>
        </form>
      </section>
    </div>
  );
}
