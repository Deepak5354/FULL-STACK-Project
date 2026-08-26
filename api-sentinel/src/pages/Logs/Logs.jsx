import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/common/DataTable';
import Select from '../../components/common/Select';
import SearchBar from '../../components/common/SearchBar';
import { requestLogs } from '../../data/mockData/logs';
import { formatDateTime } from '../../utils/helpers';
import './Logs.css';

export default function Logs() {
  const navigate = useNavigate();
  const [apiFilter, setApiFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = requestLogs.filter((log) => {
    const matchApi = apiFilter === 'all' || log.apiId === apiFilter;
    const matchStatus = statusFilter === 'all' || String(log.status).startsWith(statusFilter);
    const matchMethod = methodFilter === 'all' || log.method === methodFilter;
    const matchSearch = log.endpoint.toLowerCase().includes(search.toLowerCase());
    return matchApi && matchStatus && matchMethod && matchSearch;
  });

  const columns = [
    { key: 'timestamp', label: 'Timestamp', render: (row) => formatDateTime(row.timestamp) },
    { key: 'method', label: 'Method', render: (row) => (
      <span className={`http-method method-${row.method.toLowerCase()}`}>{row.method}</span>
    )},
    { key: 'endpoint', label: 'Endpoint', render: (row) => <span className="mono">{row.endpoint}</span> },
    { key: 'status', label: 'Status', render: (row) => (
      <span className={`status-code ${row.status >= 500 ? 'error' : row.status >= 400 ? 'warn' : 'ok'}`}>{row.status}</span>
    )},
    { key: 'latency', label: 'Latency', render: (row) => `${row.latency} ms` },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Request Logs</h1>
        <p>Inspect and filter API request logs.</p>
      </div>

      <div className="logs-filters">
        <SearchBar value={search} onChange={setSearch} placeholder="Search endpoints..." />
        <Select value={apiFilter} onChange={(e) => setApiFilter(e.target.value)} options={[
          { value: 'all', label: 'All APIs' },
          ...requestLogs.reduce((acc, l) => {
            if (!acc.find((a) => a.value === l.apiId)) acc.push({ value: l.apiId, label: l.apiName });
            return acc;
          }, []),
        ]} />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={[
          { value: 'all', label: 'All Status' },
          { value: '2', label: '2xx Success' },
          { value: '4', label: '4xx Client Error' },
          { value: '5', label: '5xx Server Error' },
        ]} />
        <Select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)} options={[
          { value: 'all', label: 'All Methods' },
          { value: 'GET', label: 'GET' },
          { value: 'POST', label: 'POST' },
          { value: 'PUT', label: 'PUT' },
          { value: 'PATCH', label: 'PATCH' },
        ]} />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        onRowClick={(row) => navigate(`/app/logs/${row.id}`)}
        emptyMessage="No logs match your filters."
      />
    </div>
  );
}
