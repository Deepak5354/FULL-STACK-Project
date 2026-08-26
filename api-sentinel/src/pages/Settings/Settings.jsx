import { useState } from 'react';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import { useApp } from '../../hooks/useAppContext';
import './Settings.css';

const sections = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'api-preferences', label: 'API Preferences' },
  { id: 'environments', label: 'Environments' },
];

export default function Settings() {
  const { user, addToast } = useApp();
  const [activeSection, setActiveSection] = useState('profile');
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [notifications, setNotifications] = useState({
    incidents: true, anomalies: true, contracts: true, weekly: false,
  });

  const handleSave = () => {
    addToast('Settings saved successfully!');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account and preferences.</p>
      </div>

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {sections.map((s) => (
            <button
              key={s.id}
              className={`settings-nav-item ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => setActiveSection(s.id)}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <div className="settings-content card">
          <div className="card-body">
            {activeSection === 'profile' && (
              <div className="settings-section">
                <h3>Profile</h3>
                <Input label="Name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                <Input label="Email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                <Button onClick={handleSave}>Save Changes</Button>
              </div>
            )}

            {activeSection === 'security' && (
              <div className="settings-section">
                <h3>Security</h3>
                <Input label="Current Password" type="password" placeholder="••••••••" />
                <Input label="New Password" type="password" placeholder="Min. 8 characters" />
                <Input label="Confirm New Password" type="password" placeholder="Repeat password" />
                <Button onClick={handleSave}>Update Password</Button>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="settings-section">
                <h3>Notifications</h3>
                {Object.entries(notifications).map(([key, val]) => (
                  <label key={key} className="toggle-row">
                    <span>{key === 'incidents' ? 'Incident alerts' : key === 'anomalies' ? 'Anomaly detection' : key === 'contracts' ? 'Contract changes' : 'Weekly summary'}</span>
                    <input
                      type="checkbox"
                      checked={val}
                      onChange={(e) => setNotifications({ ...notifications, [key]: e.target.checked })}
                    />
                  </label>
                ))}
                <Button onClick={handleSave}>Save Preferences</Button>
              </div>
            )}

            {activeSection === 'api-preferences' && (
              <div className="settings-section">
                <h3>API Preferences</h3>
                <Select label="Default Environment" options={[
                  { value: 'production', label: 'Production' },
                  { value: 'staging', label: 'Staging' },
                  { value: 'sandbox', label: 'Sandbox' },
                ]} />
                <Select label="Default Check Frequency" options={[
                  { value: '15s', label: '15 seconds' },
                  { value: '30s', label: '30 seconds' },
                  { value: '60s', label: '60 seconds' },
                ]} />
                <Button onClick={handleSave}>Save Preferences</Button>
              </div>
            )}

            {activeSection === 'environments' && (
              <div className="settings-section">
                <h3>Environments</h3>
                <div className="env-list">
                  {['production', 'staging', 'sandbox'].map((env) => (
                    <div key={env} className="env-item">
                      <span className="env-name">{env}</span>
                      <span className="env-status active">Active</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
