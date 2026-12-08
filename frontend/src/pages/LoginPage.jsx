import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

export function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, token, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if (token) navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true }); }, [token, role, navigate]);

  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const endpoint = mode === 'login' ? 'auth/login' : 'auth/register';
      const response = await fetch(`${API}/${endpoint}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || 'Unable to continue');
      if (mode === 'register') {
        setMode('login'); setForm((current) => ({ ...current, password: '' }));
      } else {
        login(body.data); navigate(body.data.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (caught) { setError(caught.message); }
    finally { setBusy(false); }
  };

  return (
    <main className="login-shell">
      <div className="login-atmosphere" aria-hidden="true"><i /><i /><i /></div>
      <section className="login-hero">
        <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="hero-kicker">SwiftParcel network</motion.span>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>Every parcel.<br /><em>Clearly tracked.</em></motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.18 }}>Book, monitor and manage deliveries from one calm, reliable workspace.</motion.p>
      </section>
      <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} className="auth-panel" aria-label="Account access">
        <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')} type="button">Sign in</button><button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')} type="button">Create account</button></div>
        <form onSubmit={submit}>
          {mode === 'register' && <label>Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>}
          <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
          {mode === 'register' && <label>Phone<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>}
          <label>Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={6} required /></label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <div className="demo-accounts"><span>Demo access</span><code>customer@swiftparcel.local</code><code>agent@swiftparcel.local</code></div>
      </motion.section>
    </main>
  );
}
