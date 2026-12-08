import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Truck,
  Building2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchAllParcels,
  fetchHubs,
  updateHubStatus,
  updateParcelStatus,
} from '../services/api';

const VALID_NEXT_OPTIONS = {
  booked: [
    { value: 'in-transit', label: 'In Transit' },
    { value: 'cancelled', label: 'Cancelled' },
  ],
  'in-transit': [{ value: 'out-for-delivery', label: 'Out for Delivery' }],
  'out-for-delivery': [{ value: 'delivered', label: 'Delivered' }],
  delivered: [],
  cancelled: [],
};

export default function AgentPanel() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');
  const [updatingHubId, setUpdatingHubId] = useState(null);

  const [parcels, setParcels] = useState([]);
  const [parcelsLoading, setParcelsLoading] = useState(true);
  const [selectedParcelId, setSelectedParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [statusSuccess, setStatusSuccess] = useState('');

  const handleAuthError = useCallback(
    (err) => {
      if (err?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return true;
      }
      return false;
    },
    [logout, navigate]
  );

  const loadHubs = useCallback(async () => {
    setHubsLoading(true);
    setHubsError('');
    try {
      const data = await fetchHubs();
      setHubs(Array.isArray(data?.hubs) ? data.hubs : []);
    } catch (err) {
      if (!handleAuthError(err)) {
        setHubsError(err.message || 'Unable to load hubs.');
      }
    } finally {
      setHubsLoading(false);
    }
  }, [handleAuthError]);

  const loadParcels = useCallback(async () => {
    if (!token) return;
    setParcelsLoading(true);
    setStatusError('');
    try {
      const data = await fetchAllParcels(token);
      const list = Array.isArray(data?.parcels) ? data.parcels : [];
      setParcels(list);
      if (list.length > 0) {
        setSelectedParcelId((prev) => {
          const nextId = prev && list.some((p) => p._id === prev) ? prev : list[0]._id;
          const active = list.find((p) => p._id === nextId);
          const opts = active ? VALID_NEXT_OPTIONS[active.status] || [] : [];
          setNextStatus(opts[0]?.value || '');
          return nextId;
        });
      } else {
        setSelectedParcelId('');
        setNextStatus('');
      }
    } catch (err) {
      if (!handleAuthError(err)) {
        setStatusError(err.message || 'Unable to load parcels.');
      }
    } finally {
      setParcelsLoading(false);
    }
  }, [token, handleAuthError]);

  useEffect(() => {
    loadHubs();
    loadParcels();
  }, [loadHubs, loadParcels]);

  const selectedParcel = parcels.find((p) => p._id === selectedParcelId) || null;
  const availableNextOptions = selectedParcel
    ? VALID_NEXT_OPTIONS[selectedParcel.status] || []
    : [];

  function handleParcelSelect(id) {
    setSelectedParcelId(id);
    setStatusError('');
    setStatusSuccess('');
    const chosen = parcels.find((p) => p._id === id);
    const opts = chosen ? VALID_NEXT_OPTIONS[chosen.status] || [] : [];
    setNextStatus(opts[0]?.value || '');
  }

  async function handleToggleHub(hub) {
    if (updatingHubId) return;
    setHubsError('');
    setUpdatingHubId(hub._id);
    try {
      const data = await updateHubStatus(hub._id, !hub.isOperational, token);
      if (data?.hub) {
        setHubs((prev) => prev.map((item) => (item._id === data.hub._id ? data.hub : item)));
      }
    } catch (err) {
      if (!handleAuthError(err)) {
        setHubsError(err.message || 'Failed to update hub status.');
      }
    } finally {
      setUpdatingHubId(null);
    }
  }

  async function handleParcelStatusSubmit(event) {
    event.preventDefault();
    if (statusSubmitting) return;

    setStatusError('');
    setStatusSuccess('');

    if (!selectedParcelId) {
      setStatusError('Please select a parcel to update.');
      return;
    }

    setStatusSubmitting(true);
    try {
      const data = await updateParcelStatus(selectedParcelId, nextStatus, token);
      const updated = data?.parcel;
      setStatusSuccess(
        `Parcel ${updated?.trackingId || ''} updated to "${updated?.status || nextStatus}".`
      );
      await loadParcels();
    } catch (err) {
      if (!handleAuthError(err)) {
        setStatusError(err.message || 'Failed to update parcel status.');
      }
    } finally {
      setStatusSubmitting(false);
    }
  }

  const operationalCount = hubs.filter((h) => h.isOperational).length;
  const unavailableCount = hubs.length - operationalCount;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Signed in as dispatch agent <strong>{customer?.name || 'Agent'}</strong>. Manage hub
            availability and advance parcel delivery milestones.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            loadHubs();
            loadParcels();
          }}
          disabled={hubsLoading || parcelsLoading}
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      <div className="summary-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Building2 size={20} />
          </div>
          <div>
            <div className="stat-label">Total Hubs</div>
            <div className="stat-value">{hubsLoading ? '—' : hubs.length}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <div className="stat-label">Operational Hubs</div>
            <div className="stat-value">{hubsLoading ? '—' : operationalCount}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <MapPin size={20} />
          </div>
          <div>
            <div className="stat-label">Unavailable Hubs</div>
            <div className="stat-value">{hubsLoading ? '—' : unavailableCount}</div>
          </div>
        </div>
      </div>

      <div className="booking-layout">
        <section className="card" aria-label="Hub availability management">
          <h3 style={{ marginBottom: '0.35rem' }}>Hub Operational Status</h3>
          <p className="page-subtitle" style={{ marginBottom: '1rem' }}>
            Toggle hub availability via <code>PATCH /api/v1/hubs/:id</code>.
          </p>

          {hubsError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{hubsError}</span>
            </div>
          )}

          {hubsLoading ? (
            <div className="state-box">
              <Loader2 size={22} />
              <span>Loading hubs from backend…</span>
            </div>
          ) : hubs.length === 0 ? (
            <div className="state-box">
              <span>No hubs found in MongoDB. Run the hub seed script first.</span>
            </div>
          ) : (
            <div className="form-grid">
              {hubs.map((hub) => (
                <div
                  key={hub._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-cream-bg)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--color-dark-brown)' }}>
                      {hub.name}
                    </div>
                    <div className="form-hint">
                      {hub.city} • {hub.pincode}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span
                      className={`status-badge ${
                        hub.isOperational ? 'status-delivered' : 'status-cancelled'
                      }`}
                    >
                      {hub.isOperational ? 'Operational' : 'Unavailable'}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                      disabled={updatingHubId === hub._id}
                      onClick={() => handleToggleHub(hub)}
                    >
                      {updatingHubId === hub._id
                        ? 'Updating…'
                        : hub.isOperational
                          ? 'Set Unavailable'
                          : 'Set Operational'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card" aria-label="Update parcel status">
          <h3 style={{ marginBottom: '0.35rem' }}>Update Parcel Status</h3>
          <p className="page-subtitle" style={{ marginBottom: '1rem' }}>
            Select a parcel by Tracking ID and advance its delivery status.
          </p>

          {statusError && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{statusError}</span>
            </div>
          )}

          {statusSuccess && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{statusSuccess}</span>
            </div>
          )}

          {parcelsLoading ? (
            <div className="state-box">
              <Loader2 size={22} />
              <span>Loading parcels…</span>
            </div>
          ) : parcels.length === 0 ? (
            <div className="state-box">
              <span>No parcels found in MongoDB yet.</span>
            </div>
          ) : (
            <form className="form-grid" onSubmit={handleParcelStatusSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="agent-parcel-select" className="form-label">
                  Select Parcel (Tracking ID)
                </label>
                <select
                  id="agent-parcel-select"
                  className="form-select"
                  value={selectedParcelId}
                  onChange={(e) => handleParcelSelect(e.target.value)}
                  disabled={statusSubmitting}
                >
                  {parcels.map((parcel) => (
                    <option key={parcel._id} value={parcel._id}>
                      {parcel.trackingId} — {parcel.destinationCity} ({parcel.status})
                    </option>
                  ))}
                </select>
                {selectedParcel && (
                  <span className="form-hint">
                    Current: <strong>{selectedParcel.status}</strong> •{' '}
                    {selectedParcel.serviceType} • ₹{selectedParcel.charge}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="agent-next-status" className="form-label">
                  Next Status
                </label>
                {availableNextOptions.length === 0 ? (
                  <div className="form-hint">
                    This parcel is in a terminal state (<strong>{selectedParcel?.status}</strong>)
                    and cannot be updated further.
                  </div>
                ) : (
                  <select
                    id="agent-next-status"
                    className="form-select"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    disabled={statusSubmitting}
                  >
                    {availableNextOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={statusSubmitting || !nextStatus || availableNextOptions.length === 0}
              >
                <Truck size={18} />
                <span>{statusSubmitting ? 'Updating Status…' : 'Advance Parcel Status'}</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
