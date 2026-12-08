import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

function ParcelJourney() {
  return (
    <div className="journey-scene" aria-label="Parcel journey from Changa to Ahmedabad">
      <div className="journey-map" aria-hidden="true">
        <span className="map-grid map-grid-one" />
        <span className="map-grid map-grid-two" />
        <svg className="journey-route" viewBox="0 0 760 250" fill="none" role="presentation">
          <path className="route-shadow" d="M92 176C190 42 310 224 405 131S565 29 668 84" />
          <path className="route-dash" d="M92 176C190 42 310 224 405 131S565 29 668 84" />
          <circle className="route-stop start-stop" cx="92" cy="176" r="8" />
          <circle className="route-stop end-stop" cx="668" cy="84" r="8" />
          <g className="parcel-route-marker">
            <animateMotion dur="8s" repeatCount="indefinite" rotate="auto" path="M92 176C190 42 310 224 405 131S565 29 668 84" />
            <circle r="13" />
            <path d="M-6 -4 0 -7 6 -4 0 0-6 -4ZM-6 -4v8L0 7V0m6-4v8L0 7" />
          </g>
        </svg>
        <div className="map-label map-label-start"><span className="map-dot" /><span><b>Changa</b><small>Parcel collected</small></span></div>
        <div className="map-label map-label-end"><span className="map-dot" /><span><b>Ahmedabad</b><small>On its way</small></span></div>
        <motion.div
          className="journey-status"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.5 }}
        >
          <span className="status-icon"><span /></span>
          <span><small>LIVE DELIVERY STATUS</small><b>Your parcel is moving</b></span>
          <span className="status-arrow" aria-hidden="true">↗</span>
        </motion.div>
        <div className="journey-distance"><span />Every stop, in view</div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, token, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (token) navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
  }, [token, role, navigate]);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      const endpoint = mode === 'login' ? 'auth/login' : 'auth/register';
      const response = await fetch(`${API}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const body = await response.json();

      if (!response.ok) throw new Error(body.message || 'Unable to continue');

      if (mode === 'register') {
        setMode('login');
        setForm((current) => ({ ...current, password: '' }));
      } else {
        login(body.data);
        navigate(body.data.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (caught) {
      setError(caught.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="landing-page">
      <div className="landing-atmosphere" aria-hidden="true">
        <span className="atmosphere-glow glow-green" />
        <span className="atmosphere-glow glow-blue" />
        <span className="atmosphere-glow glow-yellow" />
        <span className="atmosphere-grain" />
      </div>

      <header className="landing-nav">
        <a className="landing-brand" href="/" aria-label="SwiftParcel home">
          <span className="landing-brand-mark"><span /></span>
          <span>swiftparcel<span className="brand-period">.</span></span>
        </a>
        <nav className="landing-links" aria-label="Landing page">
          <a href="#how-it-works">How it works</a>
          <a href="#track">Delivery journey</a>
          <a href="#account">For customers</a>
        </nav>
        <div className="landing-nav-actions">
          <button className="landing-button landing-button-quiet" type="button" onClick={() => changeMode('login')}>Sign in</button>
          <button className="landing-button landing-button-solid" type="button" onClick={() => changeMode('register')}>Create account <span aria-hidden="true">↗</span></button>
        </div>
      </header>

      <section className="landing-hero" id="how-it-works">
        <motion.div
          className="landing-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <span className="landing-kicker"><i />DELIVERY, WITHOUT THE GUESSWORK</span>
          <h1>Every parcel.<br /><em>On its way.</em></h1>
          <p>Book in a few moments, follow every update, and know exactly where your delivery is headed.</p>
          <div className="landing-proof">
            <span className="proof-avatars" aria-hidden="true"><i>S</i><i>W</i><i>P</i></span>
            <span><b>A clearer way to deliver</b><small>From your door to their doorstep</small></span>
          </div>
        </motion.div>

        <motion.section
          className="landing-auth-card"
          id="account"
          aria-label={mode === 'login' ? 'Sign in to SwiftParcel' : 'Create a SwiftParcel account'}
          initial={{ opacity: 0, y: 22, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.65, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <div className="auth-card-heading">
            <span className="auth-eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'JOIN THE JOURNEY'}</span>
            <h2>{mode === 'login' ? 'Good to see you.' : 'Let’s get moving.'}</h2>
            <p>{mode === 'login' ? 'Sign in to check in on your deliveries.' : 'Create an account to book and track parcels.'}</p>
          </div>
          <div className="landing-auth-tabs" role="tablist" aria-label="Account action">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'selected' : ''} onClick={() => changeMode('login')}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'selected' : ''} onClick={() => changeMode('register')}>Create account</button>
          </div>
          <form onSubmit={submit}>
            {mode === 'register' && (
              <label className="landing-field">
                <span>Your name</span>
                <input autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Alex Morgan" required />
              </label>
            )}
            <label className="landing-field">
              <span>Email address</span>
              <input autoComplete="email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" required />
            </label>
            {mode === 'register' && (
              <label className="landing-field">
                <span>Phone <small>OPTIONAL</small></span>
                <input autoComplete="tel" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Your phone number" />
              </label>
            )}
            <label className="landing-field">
              <span>Password</span>
              <input autoComplete={mode === 'login' ? 'current-password' : 'new-password'} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={6} placeholder="At least 6 characters" required />
            </label>
            {error && <p className="landing-form-error" role="alert">{error}</p>}
            <button className="landing-submit" type="submit" disabled={busy}>
              <span>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in to SwiftParcel' : 'Create your account'}</span>
              {!busy && <span aria-hidden="true">→</span>}
            </button>
          </form>
          <div className="auth-card-footer"><span className="secure-mark" aria-hidden="true">✓</span> Your delivery details stay secure</div>
        </motion.section>
      </section>

      <section className="landing-journey-wrap" id="track" aria-label="A delivery in progress">
        <div className="journey-caption"><span>FROM PICKUP TO ARRIVAL</span><i /></div>
        <ParcelJourney />
      </section>

      <footer className="landing-footer">
        <span>SwiftParcel <i>·</i> Made for the miles between.</span>
        <span>Reliable delivery, thoughtfully tracked.</span>
      </footer>
    </main>
  );
}
