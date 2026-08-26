import { useState, useRef, useEffect } from 'react';
import { Menu, Bell, HelpCircle, ChevronDown, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../hooks/useAppContext';
import { getPageTitle } from './Sidebar';
import './Topbar.css';

export default function Topbar({ onMenuClick, pathname }) {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const notifications = [
    { id: 1, text: 'Payment API: High error rate detected', time: '2m ago' },
    { id: 2, text: 'Authentication API is down', time: '54m ago' },
    { id: 3, text: 'Contract change on Users API', time: '1h ago' },
  ];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="topbar-menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <h1 className="topbar-title">{getPageTitle(pathname)}</h1>
      </div>
      <div className="topbar-right">
        <div className="notif-wrapper">
          <button
            className="topbar-icon-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="notif-badge">2</span>
          </button>
          {notifOpen && (
            <div className="notif-dropdown">
              <div className="notif-header">Notifications</div>
              {notifications.map((n) => (
                <div key={n.id} className="notif-item">
                  <p>{n.text}</p>
                  <span>{n.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <button className="topbar-icon-btn" aria-label="Help">
          <HelpCircle size={20} />
        </button>
        <div className="user-menu" ref={menuRef}>
          <button className="user-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
            <span className="user-name">{user?.name || 'User'}</span>
            <ChevronDown size={16} />
          </button>
          {menuOpen && (
            <div className="user-dropdown">
              <div className="user-dropdown-info">
                <strong>{user?.name}</strong>
                <span>{user?.email}</span>
              </div>
              <button onClick={() => { navigate('/app/settings'); setMenuOpen(false); }}>
                <User size={16} /> Profile Settings
              </button>
              <button onClick={handleLogout}>
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
