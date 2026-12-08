import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

export function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: '', destinationCity: '', weightKg: 1, serviceType: 'standard' });
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`${API}/hubs`).then((response) => response.json()).then((body) => setHubs(body.data || [])).catch(() => setError('Unable to load hubs'));
  }, []);

  const estimate = Math.round((50 + 20 * Number(form.weightKg || 0)) * (form.serviceType === 'express' ? 1.5 : 1));

  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError(''); setTrackingId('');
    try {
      const response = await fetch(`${API}/parcels`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...form, weightKg: Number(form.weightKg) }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || 'Unable to book parcel');
      setTrackingId(body.data.trackingId);
      setForm({ originHubId: '', destinationCity: '', weightKg: 1, serviceType: 'standard' });
    } catch (caught) { setError(caught.message); }
    finally { setBusy(false); }
  };

  return (
    <main className="app-page"><div className="page-heading"><span className="eyebrow">New shipment</span><h1>Book a parcel</h1><p>Calculate the charge and send a parcel into the SwiftParcel network.</p></div>
      <section className="booking-layout">
        <form className="form-card" onSubmit={submit}>
          <label>Origin hub<select value={form.originHubId} onChange={(event) => setForm({ ...form, originHubId: event.target.value })} required><option value="">Select a hub</option>{hubs.filter((hub) => hub.isOperational).map((hub) => <option key={hub._id} value={hub._id}>{hub.name} — {hub.city}</option>)}</select></label>
          <label>Destination city<input value={form.destinationCity} onChange={(event) => setForm({ ...form, destinationCity: event.target.value })} required /></label>
          <label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={(event) => setForm({ ...form, weightKg: event.target.value })} required /></label>
          <fieldset><legend>Service type</legend><div className="service-options"><label><input type="radio" name="service" value="standard" checked={form.serviceType === 'standard'} onChange={(event) => setForm({ ...form, serviceType: event.target.value })} />Standard</label><label><input type="radio" name="service" value="express" checked={form.serviceType === 'express'} onChange={(event) => setForm({ ...form, serviceType: event.target.value })} />Express</label></div></fieldset>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Booking…' : 'Book parcel'}</button>
        </form>
        <aside className="estimate-card"><span className="eyebrow">Estimated charge</span><strong>₹{estimate}</strong><p>Standard ₹50 + ₹20 per kg. Express adds 50%.</p>{trackingId && <div className="success-box"><span>Booked successfully</span><strong>{trackingId}</strong></div>}</aside>
      </section>
    </main>
  );
}
