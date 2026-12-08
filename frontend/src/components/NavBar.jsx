import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PackagePlus,
  PackageCheck,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems =
    role === 'agent'
      ? [
          {
            label: 'Agent Panel',
            to: '/agent',
            icon: ShieldCheck,
            isActive: location.pathname === '/agent',
          },
        ]
      : [
          {
            label: 'Dashboard',
            to: '/my-parcels',
            icon: LayoutDashboard,
            isActive: location.pathname === '/my-parcels',
          },
          {
            label: 'Book Parcel',
            to: '/book',
            icon: PackagePlus,
            isActive: location.pathname === '/book',
          },
          {
            label: 'My Parcels',
            to: '/my-parcels?view=list',
            icon: PackageCheck,
            isActive: location.pathname === '/my-parcels' && location.search.includes('view=list'),
          },
        ];

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/', { replace: true });
  }

  const displayName = customer?.name || customer?.email || 'Guest User';
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span className="brand-icon" style={{ width: 34, height: 34 }}>
            <Truck size={18} />
          </span>
          <span className="brand-title">SwiftParcel</span>
        </div>
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Truck size={20} />
          </div>
          <div>
            <div className="brand-title">SwiftParcel</div>
            <div className="brand-subtitle">Courier &amp; Dispatch</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.label === 'Dashboard'
                ? location.pathname === '/my-parcels' && !location.search.includes('view=list')
                : item.isActive;

            return (
              <Link
                key={item.label}
                to={item.to}
                className={`nav-link ${active ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <div className="user-meta">
              <div className="user-name">{displayName}</div>
              <div className="user-role">{role || 'customer'}</div>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
