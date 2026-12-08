const statusColors = {
  booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey',
};

export function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-head">
        <div><span className="eyebrow">Tracking ID</span><h3>{trackingId}</h3></div>
        <div className="badges"><span className={`status-pill ${statusColors[status]}`}>{status}</span>{serviceType === 'express' && <span className="express-tag">Express</span>}</div>
      </div>
      <dl className="parcel-grid">
        <div><dt>Destination</dt><dd>{destinationCity}</dd></div>
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {status === 'booked' && <button className="danger-button" type="button" onClick={() => onCancel(trackingId)}>Cancel parcel</button>}
    </article>
  );
}
