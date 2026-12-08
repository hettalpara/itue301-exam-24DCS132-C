import { Zap, XCircle } from 'lucide-react';

const STATUS_STYLE_MAP = {
  booked: 'status-booked',
  'in-transit': 'status-in-transit',
  'out-for-delivery': 'status-out-for-delivery',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
};

function formatBookingDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  createdAt,
  onCancel,
}) {
  const statusClass = STATUS_STYLE_MAP[status] || 'status-cancelled';
  const isExpress = serviceType === 'express';
  const isBooked = status === 'booked';
  const formattedDate = formatBookingDate(createdAt);

  return (
    <article className="parcel-card" aria-label={`Parcel ${trackingId}`}>
      <div className="parcel-card-top">
        <div>
          <div className="detail-label">Tracking ID</div>
          <div className="tracking-id">{trackingId}</div>
        </div>

        <div className="badge-row">
          {isExpress && (
            <span className="express-tag">
              <Zap size={12} />
              EXPRESS
            </span>
          )}
          <span className={`status-badge ${statusClass}`}>
            {status.replace(/-/g, ' ')}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="detail-item">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Service Type</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>
        <div className="detail-item">
          <span className="detail-label">{formattedDate ? 'Booked On' : 'Status'}</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {formattedDate || status.replace(/-/g, ' ')}
          </span>
        </div>
      </div>

      <div className="parcel-card-footer">
        <div>
          <div className="detail-label">Total Charge</div>
          <div className="parcel-charge">₹{charge}</div>
        </div>

        {isBooked && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            <XCircle size={15} />
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
