import { Link, useNavigate } from 'react-router-dom';
import { Server, Clock, AlertCircle, Activity } from 'lucide-react';
import MetricCard from '../../components/common/MetricCard';
import DataTable from '../../components/common/DataTable';
import { StatusBadge, SeverityBadge } from '../../components/common/Badge';
import { RequestVolumeChart } from '../../components/charts/Charts';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { useLoadingSimulation } from '../../hooks/useLoadingSimulation';
import { useApp } from '../../hooks/useAppContext';
import { activeIncidents } from '../../data/mockData/incidents';
import { dashboardMetrics } from '../../data/mockData/analytics';
import { formatRequestCount } from '../../data/mockData/apis';
import './Dashboard.css';

export default function Dashboard() {
  const loading = useLoadingSimulation();
  const { apis } = useApp();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="page-container">
        <LoadingSkeleton type="cards" />
        <div className="mt-6"><LoadingSkeleton rows={5} /></div>
      </div>
    );
  }

  const healthColumns = [
    { key: 'name', label: 'API', render: (row) => (
      <Link to={`/app/apis/${row.id}`} className="api-link">{row.name}</Link>
    )},
    { key: 'version', label: 'Version', render: (row) => <span className="mono">{row.version}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'uptime', label: 'Uptime', render: (row) => `${row.uptime}%` },
    { key: 'latency', label: 'Latency', render: (row) => `${row.latency} ms` },
    { key: 'score', label: 'Reliability', render: (row) => (
      <span className={`reliability-score score-${row.reliabilityScore >= 90 ? 'high' : row.reliabilityScore >= 70 ? 'mid' : 'low'}`}>
        {row.reliabilityScore}
      </span>
    )},
  ];

  const incidentColumns = [
    { key: 'severity', label: 'Severity', render: (row) => <SeverityBadge severity={row.severity} /> },
    { key: 'api', label: 'API', render: (row) => (
      <Link to={`/app/incidents/${row.id}`}>{row.apiName}</Link>
    )},
    { key: 'title', label: 'Issue' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'duration', label: 'Duration' },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Overview</h1>
        <p>What is happening with your APIs right now?</p>
      </div>

      <div className="grid-metrics">
        <MetricCard label="Total APIs" value={dashboardMetrics.totalApis} icon={Server} />
        <MetricCard label="API Uptime" value={`${dashboardMetrics.uptime}%`} icon={Activity} variant="success" trend={{ value: '0.2%', positive: true }} />
        <MetricCard label="Avg Latency" value={`${dashboardMetrics.avgLatency} ms`} icon={Clock} />
        <MetricCard label="Error Rate" value={`${dashboardMetrics.errorRate}%`} icon={AlertCircle} variant="warning" />
      </div>

      <div className="dashboard-chart mt-6">
        <RequestVolumeChart />
      </div>

      <div className="dashboard-section mt-6">
        <div className="section-header">
          <h2 className="section-title">API Health</h2>
          <Link to="/app/apis" className="text-sm">View all →</Link>
        </div>
        <DataTable columns={healthColumns} data={apis} onRowClick={(row) => navigate(`/app/apis/${row.id}`)} />
      </div>

      <div className="dashboard-section mt-6">
        <div className="section-header">
          <h2 className="section-title">Active Incidents</h2>
          <Link to="/app/incidents" className="text-sm">View all →</Link>
        </div>
        {activeIncidents.length ? (
          <DataTable columns={incidentColumns} data={activeIncidents} onRowClick={(row) => navigate(`/app/incidents/${row.id}`)} />
        ) : (
          <div className="table-empty">No active incidents.</div>
        )}
      </div>
    </div>
  );
}
