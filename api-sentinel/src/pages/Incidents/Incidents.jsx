import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../components/common/DataTable';
import Select from '../../components/common/Select';
import { SeverityBadge, StatusBadge } from '../../components/common/Badge';
import { incidents } from '../../data/mockData/incidents';
import { formatDateTime } from '../../utils/helpers';
import './Incidents.css';

export default function Incidents() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');

  const filtered = incidents.filter((inc) => {
    const matchStatus = statusFilter === 'all' || inc.status === statusFilter;
    const matchSeverity = severityFilter === 'all' || inc.severity === severityFilter;
    return matchStatus && matchSeverity;
  });

  const columns = [
    { key: 'severity', label: 'Severity', render: (row) => <SeverityBadge severity={row.severity} /> },
    { key: 'api', label: 'API', render: (row) => row.apiName },
    { key: 'title', label: 'Issue' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'started', label: 'Started', render: (row) => formatDateTime(row.startedAt) },
    { key: 'duration', label: 'Duration' },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Incident Center</h1>
        <p>Track and investigate API incidents.</p>
      </div>

      <div className="incidents-filters">
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={[
          { value: 'all', label: 'All Status' },
          { value: 'active', label: 'Active' },
          { value: 'resolved', label: 'Resolved' },
        ]} />
        <Select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} options={[
          { value: 'all', label: 'All Severity' },
          { value: 'critical', label: 'Critical' },
          { value: 'high', label: 'High' },
          { value: 'medium', label: 'Medium' },
          { value: 'low', label: 'Low' },
        ]} />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        onRowClick={(row) => navigate(`/app/incidents/${row.id}`)}
      />
    </div>
  );
}
