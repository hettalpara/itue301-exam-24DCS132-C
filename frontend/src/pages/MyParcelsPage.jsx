import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  PackagePlus,
  AlertTriangle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { cancelParcel, fetchMyParcels } from '../services/api';

const STATUS_FILTERS = [
  { key: 'all', label: 'All Parcels' },
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const loadParcels = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyParcels(token);
      setParcels(Array.isArray(data?.parcels) ? data.parcels : []);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to load your parcels.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadParcels();
  }, [loadParcels]);

  async function handleCancel(parcelId) {
    setActionError('');
    try {
      const data = await cancelParcel(parcelId, token);
      const updatedParcel = data?.parcel;
      if (updatedParcel) {
        setParcels((prev) =>
          prev.map((parcel) => (parcel._id === updatedParcel._id ? updatedParcel : parcel))
        );
      }
    } catch (err) {
      setActionError(err.message || 'Failed to cancel parcel.');
    }
  }

  const filteredParcels =
    activeFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === activeFilter);

  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const activeCount = parcels.filter((p) =>
    ['in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Track shipment progress, filter by status, and manage booked parcels.
          </p>
        </div>

        <Link to="/book" className="btn btn-primary">
          <PackagePlus size={18} />
          Book New Parcel
        </Link>
      </div>

      <div className="summary-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Package size={20} />
          </div>
          <div>
            <div className="stat-label">Total Shipments</div>
            <div className="stat-value">{parcels.length}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Clock size={20} />
          </div>
          <div>
            <div className="stat-label">Booked</div>
            <div className="stat-value">{bookedCount}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Truck size={20} />
          </div>
          <div>
            <div className="stat-label">In Transit</div>
            <div className="stat-value">{activeCount}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="stat-label">Delivered</div>
            <div className="stat-value">{deliveredCount}</div>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-pills" role="group" aria-label="Filter parcels by status">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={`filter-pill ${activeFilter === filter.key ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {actionError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{actionError}</span>
        </div>
      )}

      {loading && (
        <div className="state-box" role="status">
          <div className="state-icon">
            <Loader2 size={24} />
          </div>
          <h3>Loading your parcels…</h3>
          <p className="page-subtitle">Fetching latest hub scan updates.</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box" role="alert">
          <div className="state-icon">
            <AlertTriangle size={24} />
          </div>
          <h3>Unable to load shipments</h3>
          <p className="page-subtitle">{error}</p>
          <button type="button" className="btn btn-primary" onClick={loadParcels}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="state-box">
          <div className="state-icon">
            <Package size={24} />
          </div>
          <h3>No parcels found</h3>
          <p className="page-subtitle">
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : 'There are no parcels matching the selected status filter.'}
          </p>
          {parcels.length === 0 ? (
            <Link to="/book" className="btn btn-primary">
              Book Your First Parcel
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setActiveFilter('all')}
            >
              Show All Parcels
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              createdAt={parcel.createdAt}
              onCancel={() => handleCancel(parcel._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
