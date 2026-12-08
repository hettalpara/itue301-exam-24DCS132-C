import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  PackagePlus,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import ParcelCard from '../components/ParcelCard';

const INITIAL_PREVIEW_PARCELS = [
  {
    trackingId: 'SP-849201',
    destinationCity: 'Bengaluru',
    weightKg: 3.5,
    serviceType: 'express',
    status: 'booked',
    charge: 180,
  },
  {
    trackingId: 'SP-849174',
    destinationCity: 'Mumbai',
    weightKg: 6.0,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 170,
  },
  {
    trackingId: 'SP-849112',
    destinationCity: 'Jaipur',
    weightKg: 1.8,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 129,
  },
  {
    trackingId: 'SP-848990',
    destinationCity: 'Pune',
    weightKg: 4.2,
    serviceType: 'standard',
    status: 'delivered',
    charge: 134,
  },
  {
    trackingId: 'SP-848805',
    destinationCity: 'Surat',
    weightKg: 2.0,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 90,
  },
];

const STATUS_FILTERS = [
  { key: 'all', label: 'All Parcels' },
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_PREVIEW_PARCELS);
  const [activeFilter, setActiveFilter] = useState('all');
  const [uiState, setUiState] = useState('ready'); // ready | loading | error

  function handleCancel(trackingId) {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    );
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
              onClick={() => {
                setUiState('ready');
                setActiveFilter(filter.key);
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
            onClick={() => setUiState(uiState === 'loading' ? 'ready' : 'loading')}
          >
            {uiState === 'loading' ? 'Show Data' : 'Preview Loading'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
            onClick={() => setUiState(uiState === 'error' ? 'ready' : 'error')}
          >
            {uiState === 'error' ? 'Clear Error' : 'Preview Error'}
          </button>
        </div>
      </div>

      {uiState === 'loading' && (
        <div className="state-box" role="status">
          <div className="state-icon">
            <Loader2 size={24} />
          </div>
          <h3>Loading your parcels…</h3>
          <p className="page-subtitle">Fetching latest hub scan updates.</p>
        </div>
      )}

      {uiState === 'error' && (
        <div className="state-box" role="alert">
          <div className="state-icon">
            <AlertTriangle size={24} />
          </div>
          <h3>Unable to load shipments</h3>
          <p className="page-subtitle">
            Please check your connection and try refreshing your parcel list.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => setUiState('ready')}>
            Retry
          </button>
        </div>
      )}

      {uiState === 'ready' && filteredParcels.length === 0 && (
        <div className="state-box">
          <div className="state-icon">
            <Package size={24} />
          </div>
          <h3>No parcels found</h3>
          <p className="page-subtitle">
            There are no parcels matching the selected status filter.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setActiveFilter('all')}
          >
            Show All Parcels
          </button>
        </div>
      )}

      {uiState === 'ready' && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
