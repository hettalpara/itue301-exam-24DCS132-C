import { ShieldCheck, ClipboardList, Truck, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { customer } = useAuth();

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Signed in as dispatch agent <strong>{customer?.name || 'Agent'}</strong>. Hub
            dispatch controls will connect to the backend in upcoming steps.
          </p>
        </div>
      </div>

      <div className="summary-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <ClipboardList size={20} />
          </div>
          <div>
            <div className="stat-label">Pending Pickups</div>
            <div className="stat-value">12</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Truck size={20} />
          </div>
          <div>
            <div className="stat-label">Active Linehauls</div>
            <div className="stat-value">5</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <MapPin size={20} />
          </div>
          <div>
            <div className="stat-label">Assigned Hub</div>
            <div className="stat-value">Ahmedabad</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div className="stat-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h3>Agent Workspace Placeholder</h3>
            <p className="page-subtitle">
              Lazy-loaded route protected for users with the <code>agent</code> role.
            </p>
          </div>
        </div>
        <p style={{ color: 'var(--color-muted-text)', fontSize: '0.94rem' }}>
          In the next steps, agents will update parcel statuses (Booked → In Transit → Out for
          Delivery → Delivered) and monitor hub dispatch events here.
        </p>
      </div>
    </div>
  );
}
