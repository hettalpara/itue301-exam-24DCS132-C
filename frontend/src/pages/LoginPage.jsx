import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Truck,
  ShieldCheck,
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerUser } from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccessMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setError('');
    setSuccessMessage('');

    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();

      if (trimmedName.length < 2) {
        setError('Please enter your full name.');
        return;
      }

      if (!/^[0-9+\-\s]{7,15}$/.test(trimmedPhone)) {
        setError('Please enter a valid phone number (7–15 digits).');
        return;
      }

      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setIsSubmitting(true);
      try {
        await registerUser({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          password,
        });

        setPassword('');
        setConfirmPassword('');
        setMode('login');
        setSuccessMessage('Registration successful! Please sign in with your new account.');
      } catch (err) {
        setError(err.message || 'Registration failed. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await loginUser({ email: trimmedEmail, password });
      const token = data?.token;
      const customerData = data?.customer || data?.user;
      const resolvedRole = data?.role || customerData?.role || 'customer';

      if (!token) {
        throw new Error('Invalid server response: missing authentication token.');
      }

      login({
        customer: customerData || { email: trimmedEmail, role: resolvedRole },
        token,
        role: resolvedRole,
      });

      navigate(resolvedRole === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="brand-icon">
              <Truck size={22} />
            </div>
            <div>
              <div className="brand-title" style={{ fontSize: '1.35rem' }}>
                SwiftParcel
              </div>
              <div className="brand-subtitle">Enterprise Courier &amp; Dispatch</div>
            </div>
          </div>

          <h1 className="auth-hero-title">
            Reliable parcel booking and real-time hub tracking.
          </h1>
          <p className="auth-hero-copy">
            Book standard or express shipments across major Indian hubs, calculate instant
            transparent fares, and monitor every parcel milestone from dispatch to doorstep.
          </p>

          <div className="auth-highlights">
            <div className="auth-highlight-item">
              <Clock size={18} color="#D97745" />
              <span>Instant fare estimation with Standard &amp; Express tiers</span>
            </div>
            <div className="auth-highlight-item">
              <MapPin size={18} color="#D97745" />
              <span>End-to-end status tracking across regional hubs</span>
            </div>
            <div className="auth-highlight-item">
              <ShieldCheck size={18} color="#D97745" />
              <span>Role-separated customer and dispatch agent workspaces</span>
            </div>
          </div>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'rgba(247, 239, 227, 0.58)' }}>
          SwiftParcel Logistics Portal
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Sign in to manage bookings and track your shipments.'
              : 'Register as a SwiftParcel customer to start shipping.'}
          </p>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
              disabled={isSubmitting}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
              disabled={isSubmitting}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{successMessage}</span>
            </div>
          )}

          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label htmlFor="auth-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    className="form-input"
                    placeholder="e.g. Aarav Patel"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="auth-phone" className="form-label">
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    className="form-input"
                    placeholder="e.g. 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={isSubmitting}
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="auth-email" className="form-label">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password" className="form-label">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="form-input"
                placeholder="Minimum 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="auth-confirm-password" className="form-label">
                  Confirm Password
                </label>
                <input
                  id="auth-confirm-password"
                  type="password"
                  className="form-input"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} />
                  <span>{mode === 'login' ? 'Signing In…' : 'Creating Account…'}</span>
                </>
              ) : (
                <span>{mode === 'login' ? 'Sign In to Dashboard' : 'Create Customer Account'}</span>
              )}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
