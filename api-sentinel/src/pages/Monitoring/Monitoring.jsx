import { useState } from 'react';
import MetricCard from '../../components/common/MetricCard';
import { LatencyChart, ErrorRateChart } from '../../components/charts/Charts';
import { StatusBadge } from '../../components/common/Badge';
import { monitoringSummary } from '../../data/mockData/analytics';
import { anomalies } from '../../data/mockData/apis';
import { useApp } from '../../hooks/useAppContext';
import './Monitoring.css';

export default function Monitoring() {
  const [availRange, setAvailRange] = useState('24h');
  const { apis } = useApp();

  const availMap = { '24h': monitoringSummary.availability24h, '7d': monitoringSummary.availability7d, '30d': monitoringSummary.availability30d };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Monitoring</h1>
        <p>Real-time API health and performance monitoring.</p>
      </div>

      <div className="health-summary">
        <div className="health-count healthy">
          <strong>{monitoringSummary.healthy}</strong>
          <span>Healthy</span>
        </div>
        <div className="health-count degraded">
          <strong>{monitoringSummary.degraded}</strong>
          <span>Degraded</span>
        </div>
        <div className="health-count down">
          <strong>{monitoringSummary.down}</strong>
          <span>Down</span>
        </div>
      </div>

      <div className="grid-metrics mt-6">
        <MetricCard label="Availability" value={`${availMap[availRange]}%`} />
        <MetricCard label="P50 Latency" value={`${monitoringSummary.latencyP50} ms`} />
        <MetricCard label="P95 Latency" value={`${monitoringSummary.latencyP95} ms`} />
        <MetricCard label="P99 Latency" value={`${monitoringSummary.latencyP99} ms`} />
      </div>

      <div className="avail-filter mt-4">
        {['24h', '7d', '30d'].map((r) => (
          <button key={r} className={`time-range-btn ${availRange === r ? 'active' : ''}`} onClick={() => setAvailRange(r)}>
            {r === '24h' ? '24 hours' : r === '7d' ? '7 days' : '30 days'}
          </button>
        ))}
      </div>

      <div className="grid-2 mt-6">
        <LatencyChart />
        <ErrorRateChart />
      </div>

      <div className="mt-6">
        <h2 className="section-title">Anomaly Detection</h2>
        <div className="anomaly-list">
          {anomalies.map((a) => (
            <div key={a.id} className={`anomaly-card severity-${a.severity}`}>
              <div className="anomaly-header">
                <StatusBadge status={a.severity} />
                <span className="anomaly-api">{a.apiName}</span>
              </div>
              <h3>{a.type === 'latency' ? 'Latency anomaly detected' : a.type === 'error_rate' ? 'Error rate anomaly detected' : 'Timeout anomaly detected'}</h3>
              <div className="anomaly-metrics">
                <div>
                  <span>Normal</span>
                  <strong>{a.type === 'latency' ? `${a.normalValue} ms` : `${a.normalValue}%`}</strong>
                </div>
                <div>
                  <span>Current</span>
                  <strong>{a.type === 'latency' ? `${a.currentValue} ms` : `${a.currentValue}%`}</strong>
                </div>
                <div>
                  <span>Increase</span>
                  <strong className="text-danger">+{a.increase}%</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <h2 className="section-title">API Status</h2>
        <div className="api-status-grid">
          {apis.map((api) => (
            <div key={api.id} className={`api-status-card status-${api.status}`}>
              <div className="flex justify-between items-center">
                <strong>{api.name}</strong>
                <StatusBadge status={api.status} />
              </div>
              <div className="api-status-metrics">
                <span>{api.uptime}% uptime</span>
                <span>{api.latency} ms</span>
                <span>{api.errorRate}% errors</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
