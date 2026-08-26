import './MetricCard.css';

export default function MetricCard({ label, value, subValue, trend, icon: Icon, variant = 'default' }) {
  return (
    <div className={`metric-card metric-${variant}`}>
      <div className="metric-header">
        <span className="metric-label">{label}</span>
        {Icon && <Icon size={18} className="metric-icon" aria-hidden="true" />}
      </div>
      <div className="metric-value">{value}</div>
      {(subValue || trend) && (
        <div className="metric-footer">
          {subValue && <span className="metric-sub">{subValue}</span>}
          {trend && (
            <span className={`metric-trend ${trend.positive ? 'trend-up' : 'trend-down'}`}>
              {trend.positive ? '↑' : '↓'} {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
