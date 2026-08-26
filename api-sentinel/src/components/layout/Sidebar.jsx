import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Boxes, Activity, AlertTriangle, BarChart3, PlayCircle,
  FileText, Key, FileCheck, RotateCcw, Users, Settings, X, Shield,
} from 'lucide-react';
import './Sidebar.css';

const navItems = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/apis', label: 'APIs', icon: Boxes },
  { to: '/app/api-usage', label: 'API Usage', icon: PlayCircle },
  { to: '/app/monitoring', label: 'Monitoring', icon: Activity },
  { to: '/app/incidents', label: 'Incidents', icon: AlertTriangle },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/logs', label: 'Logs', icon: FileText },
  { to: '/app/api-keys', label: 'API Keys', icon: Key },
  { to: '/app/contracts', label: 'Contracts', icon: FileCheck },
  { to: '/app/replay', label: 'Request Replay', icon: RotateCcw },
  { to: '/app/team', label: 'Team', icon: Users },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <Shield size={24} className="brand-icon" />
            <span className="brand-text">API Sentinel</span>
          </div>
          <button className="sidebar-close" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

export function getPageTitle(pathname) {
  const item = navItems.find((n) =>
    n.end ? pathname === n.to : pathname.startsWith(n.to)
  );
  if (pathname.includes('/apis/') && !pathname.includes('create')) return 'API Details';
  if (pathname.includes('/apis/create')) return 'Create API';
  if (pathname.includes('/incidents/')) return 'Incident Details';
  if (pathname.includes('/logs/')) return 'Request Details';
  return item?.label || 'Dashboard';
}
