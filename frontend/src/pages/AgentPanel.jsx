import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

export default function AgentPanel() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/hubs`).then((response) => response.json()).then((body) => setHubs(body.data || [])).catch(() => setError('Unable to load agent tools'));
  }, []);

  const toggleHub = async (id) => {
    try {
      const response = await fetch(`${API}/hubs/${id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message);
      setHubs((current) => current.map((hub) => hub._id === id ? body.data : hub));
    } catch (caught) { setError(caught.message); }
  };

  return (
    <main className="app-page"><div className="page-heading"><span className="eyebrow">Agent tools</span><h1>Operations panel</h1><p>Manage hub availability and parcel operations.</p></div>
      {error && <p className="form-error standalone">{error}</p>}
      <section className="agent-grid"><div className="form-card"><h2>Hub availability</h2>{hubs.map((hub) => <div className="hub-row" key={hub._id}><div><strong>{hub.name}</strong><span>{hub.city} · {hub.pincode}</span></div><button type="button" className={hub.isOperational ? 'status-button live' : 'status-button'} onClick={() => toggleHub(hub._id)}>{hub.isOperational ? 'Operational' : 'Paused'}</button></div>)}</div><div className="form-card"><h2>Status updates</h2><p>Use a parcel ID with <code>PATCH /api/v1/parcels/:id/status</code> to move a shipment forward.</p><div className="flow-preview"><span>Booked</span><b>→</b><span>In transit</span><b>→</b><span>Out for delivery</span><b>→</b><span>Delivered</span></div></div></section>
    </main>
  );
}
