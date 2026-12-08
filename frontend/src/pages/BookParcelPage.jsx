import { useEffect, useState } from 'react';
import { PackagePlus, CheckCircle2, AlertCircle, Zap, Truck, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createParcel, fetchHubs } from '../services/api';

export default function BookParcelPage() {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2.5');
  const [serviceType, setServiceType] = useState('standard');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHubs() {
      setHubsLoading(true);
      setHubsError('');
      try {
        const data = await fetchHubs();
        if (cancelled) return;

        const hubList = Array.isArray(data?.hubs) ? data.hubs : [];
        setHubs(hubList);

        const firstOperational = hubList.find((hub) => hub.isOperational);
        setOriginHubId(firstOperational ? firstOperational._id : '');
      } catch (err) {
        if (!cancelled) {
          setHubsError(err.message || 'Unable to load hubs from the server.');
        }
      } finally {
        if (!cancelled) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();
    return () => {
      cancelled = true;
    };
  }, []);

  const numericWeight = parseFloat(weightKg);
  const isWeightValid = !Number.isNaN(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30;
  const multiplier = serviceType === 'express' ? 1.5 : 1;

  // Derived directly during render without separate charge state
  const estimatedCharge = isWeightValid
    ? Math.round((50 + 20 * numericWeight) * multiplier)
    : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setError('');
    setConfirmation(null);

    if (!originHubId) {
      setError('Please select an operational origin hub.');
      return;
    }

    if (destinationCity.trim().length < 2) {
      setError('Please enter a valid destination city.');
      return;
    }

    if (!isWeightValid) {
      setError('Parcel weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await createParcel(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        },
        token
      );

      setConfirmation(data?.parcel || null);
      setDestinationCity('');
    } catch (err) {
      setError(err.message || 'Failed to book parcel. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Schedule a pickup from an operational SwiftParcel hub with instant fare calculation.
          </p>
        </div>
      </div>

      {hubsError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{hubsError}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {confirmation && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Parcel Booked ({confirmation.trackingId})</strong> —{' '}
            {confirmation.originHubId?.name || 'Origin Hub'} to {confirmation.destinationCity} (
            {confirmation.weightKg} kg, {confirmation.serviceType}) for{' '}
            <strong>₹{confirmation.charge}</strong>.
          </div>
        </div>
      )}

      <div className="booking-layout">
        <form className="card form-grid" onSubmit={handleSubmit} noValidate>
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="origin-hub" className="form-label">
                Origin Hub
              </label>
              <select
                id="origin-hub"
                className="form-select"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading || hubs.length === 0 || isSubmitting}
                required
              >
                {hubsLoading && <option value="">Loading hubs…</option>}
                {!hubsLoading && hubs.length === 0 && (
                  <option value="">No hubs available</option>
                )}
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                    {hub.name} ({hub.city})
                    {!hub.isOperational ? ' — Unavailable' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destination-city" className="form-label">
                Destination City
              </label>
              <input
                id="destination-city"
                type="text"
                className="form-input"
                placeholder="e.g. Bengaluru"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="weight-kg" className="form-label">
              Weight (kg)
            </label>
            <input
              id="weight-kg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              className="form-input"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              disabled={isSubmitting}
              required
            />
            <span className="form-hint">Allowed parcel weight: 0.1 kg to 30 kg.</span>
            {weightKg !== '' && !isWeightValid && (
              <span className="form-error">Weight must be between 0.1 and 30 kg.</span>
            )}
          </div>

          <div className="form-group">
            <span className="form-label">Service Type</span>
            <div className="service-options">
              <label
                className={`service-option ${serviceType === 'standard' ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                  disabled={isSubmitting}
                />
                <div>
                  <div className="service-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Truck size={15} />
                    Standard
                  </div>
                  <div className="service-desc">3–5 business days • 1× base rate</div>
                </div>
              </label>

              <label
                className={`service-option ${serviceType === 'express' ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                  disabled={isSubmitting}
                />
                <div>
                  <div className="service-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Zap size={15} color="#D97745" />
                    Express
                  </div>
                  <div className="service-desc">Next-day priority • 1.5× multiplier</div>
                </div>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting || hubsLoading || !originHubId}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} />
                <span>Booking Parcel…</span>
              </>
            ) : (
              <>
                <PackagePlus size={18} />
                <span>Confirm Booking</span>
              </>
            )}
          </button>
        </form>

        <aside className="fare-panel" aria-label="Estimated fare summary">
          <div className="detail-label">Estimated Charge</div>
          <div className="fare-amount">
            {isWeightValid ? `₹${estimatedCharge}` : '—'}
          </div>
          <p className="form-hint">
            Final charge is verified on the server using base fee, weight, and service tier.
          </p>

          <div className="fare-breakdown">
            <div className="fare-row">
              <span>Base Handling Fee</span>
              <strong>₹50</strong>
            </div>
            <div className="fare-row">
              <span>Weight Charge (₹20 × {isWeightValid ? numericWeight : 0} kg)</span>
              <strong>
                ₹{isWeightValid ? Math.round(20 * numericWeight) : 0}
              </strong>
            </div>
            <div className="fare-row">
              <span>Service Multiplier</span>
              <strong>{multiplier}× ({serviceType})</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
