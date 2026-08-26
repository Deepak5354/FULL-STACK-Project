import { Outlet } from 'react-router-dom';
import './AuthLayout.css';

export default function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-layout-brand">
        <h1>API Sentinel</h1>
        <p>Observe. Protect. Understand your APIs.</p>
      </div>
      <div className="auth-layout-content">
        <Outlet />
      </div>
    </div>
  );
}
