import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(password) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

export default function Login() {
  const { user, profile, signup, login, loginWithGoogle } = useAuth();
  const { t } = usePreferences();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return (
      <div className="page narrow">
        <section className="card auth-card">
          <h1>
            {t.auth.signedInAs} {profile?.name || user.displayName || user.email}
          </h1>
          <p className="muted">
            {t.auth.roleLabel}: <strong>{profile?.role || 'worker'}</strong>
          </p>
          <div className="hero-actions">
            <Link to="/new-visit" className="btn btn-primary">
              {t.auth.goNewVisit}
            </Link>
            <Link to="/dashboard" className="btn btn-secondary">
              {t.auth.goDashboard}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === 'signup' && trimmedName.length < 2) {
      setError(t.auth.errors.invalidName);
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setError(t.auth.errors.invalidEmail);
      return;
    }
    if (!isStrongPassword(password)) {
      setError(t.auth.errors.weakPassword);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signup(trimmedName, trimmedEmail, password);
      } else {
        await login(trimmedEmail, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page narrow">
      <section className="card auth-card">
        <h1>{mode === 'login' ? t.auth.loginTitle : t.auth.signupTitle}</h1>
        <p className="muted">{mode === 'login' ? t.auth.loginSub : t.auth.signupSub}</p>

        <button
          type="button"
          className="btn btn-secondary btn-full"
          style={{ marginTop: '1rem' }}
          onClick={handleGoogle}
          disabled={submitting}
        >
          {t.auth.googleBtn}
        </button>

        <div className="divider-row">
          <span>{t.auth.orDivider}</span>
        </div>

        <form onSubmit={handleSubmit} className="form" noValidate style={{ marginTop: 0 }}>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="auth-name">{t.auth.nameLabel}</label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.auth.namePlaceholder}
                autoComplete="name"
                required
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">{t.auth.emailLabel}</label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              autoComplete="email"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">{t.auth.passwordLabel}</label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
            <span className="hint">{t.auth.passwordHint}</span>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? '...' : mode === 'login' ? t.auth.loginBtn : t.auth.signupBtn}
          </button>
        </form>

        <button
          type="button"
          className="link-btn"
          onClick={() => {
            setError('');
            setMode(mode === 'login' ? 'signup' : 'login');
          }}
        >
          {mode === 'login' ? t.auth.switchToSignup : t.auth.switchToLogin}
        </button>
      </section>
    </div>
  );
}
