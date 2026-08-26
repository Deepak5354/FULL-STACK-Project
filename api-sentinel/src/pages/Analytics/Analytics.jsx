import { useState } from 'react';
import MetricCard from '../../components/common/MetricCard';
import DataTable from '../../components/common/DataTable';
import Select from '../../components/common/Select';
import { RequestVolumeChart, ApiUsageChart, StatusCodeChart } from '../../components/charts/Charts';
import { dashboardMetrics, apiUsageData, statusCodeDistribution, topEndpoints } from '../../data/mockData/analytics';
import { formatNumber } from '../../utils/helpers';
import './Analytics.css';

export default function Analytics() {
  const [dateRange, setDateRange] = useState('7d');

  const endpointColumns = [
    { key: 'endpoint', label: 'Endpoint', render: (row) => <span className="mono">{row.endpoint}</span> },
    { key: 'requests', label: 'Requests', render: (row) => formatNumber(row.requests) },
    { key: 'latency', label: 'Avg Latency', render: (row) => `${row.avgLatency} ms` },
  ];

  return (
    <div className="page-container">
      <div className="page-header flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1>Analytics</h1>
          <p>API traffic, performance, and usage insights.</p>
        </div>
        <Select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          options={[
            { value: '24h', label: 'Last 24 hours' },
            { value: '7d', label: 'Last 7 days' },
            { value: '30d', label: 'Last 30 days' },
          ]}
        />
      </div>

      <div className="grid-metrics">
        <MetricCard label="Total Requests" value={formatNumber(dashboardMetrics.totalRequests)} />
        <MetricCard label="Successful" value={formatNumber(dashboardMetrics.successfulRequests)} variant="success" />
        <MetricCard label="Failed" value={formatNumber(dashboardMetrics.failedRequests)} variant="danger" />
        <MetricCard label="Avg Latency" value={`${dashboardMetrics.avgLatency} ms`} />
      </div>

      <div className="mt-6">
        <RequestVolumeChart defaultRange={dateRange === '24h' ? '24h' : dateRange === '7d' ? '7d' : '30d'} />
      </div>

      <div className="grid-2 mt-6">
        <ApiUsageChart data={apiUsageData} />
        <StatusCodeChart data={statusCodeDistribution} />
      </div>

      <div className="mt-6">
        <h2 className="section-title">Most-Used Endpoints</h2>
        <DataTable columns={endpointColumns} data={topEndpoints} />
      </div>
    </div>
  );
}
