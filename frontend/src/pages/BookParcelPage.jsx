import { useState } from 'react';
import { PackagePlus, CheckCircle2, AlertCircle, Zap, Truck } from 'lucide-react';

const ORIGIN_HUBS = [
  'Ahmedabad Hub',
  'Vadodara Hub',
  'Surat Hub',
  'Rajkot Hub',
  'Mumbai Hub',
  'Pune Hub',
];

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('Ahmedabad Hub');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2.5');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const numericWeight = parseFloat(weightKg);
  const isWeightValid = !Number.isNaN(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30;
  const multiplier = serviceType === 'express' ? 1.5 : 1;

  // Derived directly during render without separate charge state
  const estimatedCharge = isWeightValid
    ? Math.round((50 + 20 * numericWeight) * multiplier)
    : 0;

  function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setConfirmation(null);

    if (!originHub) {
      setError('Please select an origin hub.');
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

    const previewTrackingId = `SP-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmation({
      trackingId: previewTrackingId,
      originHub,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge: estimatedCharge,
    });
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Schedule a pickup from any SwiftParcel hub with instant fare calculation.
          </p>
        </div>
      </div>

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
            <strong>Booking Preview Created ({confirmation.trackingId})</strong> —{' '}
            {confirmation.originHub} to {confirmation.destinationCity} ({confirmation.weightKg} kg,{' '}
            {confirmation.serviceType}) for <strong>₹{confirmation.charge}</strong>.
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
                value={originHub}
                onChange={(e) => setOriginHub(e.target.value)}
              >
                {ORIGIN_HUBS.map((hub) => (
                  <option key={hub} value={hub}>
                    {hub}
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

          <button type="submit" className="btn btn-primary">
            <PackagePlus size={18} />
            Confirm Booking
          </button>
        </form>

        <aside className="fare-panel" aria-label="Estimated fare summary">
          <div className="detail-label">Estimated Charge</div>
          <div className="fare-amount">
            {isWeightValid ? `₹${estimatedCharge}` : '—'}
          </div>
          <p className="form-hint">
            Calculated live from base fee, parcel weight, and service multiplier.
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
