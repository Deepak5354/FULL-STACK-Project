import './Badge.css';

const variants = {
  default: 'badge-default',
  success: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  info: 'badge-info',
  primary: 'badge-primary',
};

export default function Badge({ children, variant = 'default', dot = false, className = '' }) {
  return (
    <span className={`badge ${variants[variant]} ${className}`}>
      {dot && <span className="badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const map = {
    healthy: { label: 'Healthy', variant: 'success' },
    degraded: { label: 'Degraded', variant: 'warning' },
    down: { label: 'Down', variant: 'danger' },
    active: { label: 'Active', variant: 'danger' },
    resolved: { label: 'Resolved', variant: 'success' },
    valid: { label: 'Valid', variant: 'success' },
    warning: { label: 'Warning', variant: 'warning' },
    critical: { label: 'Critical', variant: 'danger' },
    high: { label: 'High', variant: 'danger' },
    medium: { label: 'Medium', variant: 'warning' },
    low: { label: 'Low', variant: 'info' },
    pending: { label: 'Pending', variant: 'warning' },
    revoked: { label: 'Revoked', variant: 'danger' },
  };
  const config = map[status] || { label: status, variant: 'default' };
  return <Badge variant={config.variant} dot>{config.label}</Badge>;
}

export function SeverityBadge({ severity }) {
  return <StatusBadge status={severity} />;
}
