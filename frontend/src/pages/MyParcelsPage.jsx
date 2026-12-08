import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ParcelCard } from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

export function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(`${API}/parcels/my`, { headers: { Authorization: `Bearer ${token}` } });
        const body = await response.json();
        if (response.status === 401) { logout(); navigate('/'); return; }
        if (!response.ok) throw new Error(body.message || 'Unable to load your parcels. Please try again.');
        setParcels(body.data || []);
      } catch (caught) { setError(caught.message || 'Unable to load your parcels. Please try again.'); }
      finally { setLoading(false); }
    };
    load();
  }, [token, logout, navigate]);

  const filtered = useMemo(() => filter === 'All' ? parcels : parcels.filter((parcel) => parcel.status === filter), [parcels, filter]);

  const cancelParcel = async (trackingId) => {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    try {
      const response = await fetch(`${API}/parcels/${parcel._id}/cancel`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message);
      setParcels((current) => current.map((item) => item._id === parcel._id ? body.data : item));
    } catch (caught) { setError(caught.message); }
  };

  return (
    <main className="app-page"><div className="page-heading-row"><div className="page-heading"><span className="eyebrow">Shipment history</span><h1>My parcels</h1></div><label className="filter-control">Status<select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option>{['booked','in-transit','out-for-delivery','delivered','cancelled'].map((status) => <option key={status}>{status}</option>)}</select></label></div>
      {loading && <div className="loading-state">Loading your parcels…</div>}
      {error && <p className="form-error standalone">{error}</p>}
      {!loading && !error && filtered.length === 0 && <div className="empty-state"><h2>No parcels found</h2><p>Book a parcel or change the status filter.</p></div>}
      <div className="parcel-grid-cards">{filtered.map((parcel) => <ParcelCard key={parcel._id} trackingId={parcel.trackingId} destinationCity={parcel.destinationCity} weightKg={parcel.weightKg} serviceType={parcel.serviceType} status={parcel.status} charge={parcel.charge} onCancel={cancelParcel} />)}</div>
    </main>
  );
}
