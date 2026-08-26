import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Boxes } from 'lucide-react';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import DataTable from '../../components/common/DataTable';
import EmptyState from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/Badge';
import { useApp } from '../../hooks/useAppContext';
import { formatRequestCount } from '../../data/mockData/apis';
import './APIs.css';

export default function APIs() {
  const { apis } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = apis.filter((api) => {
    const matchesSearch = api.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || api.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const columns = [
    { key: 'name', label: 'API', render: (row) => (
      <div>
        <Link to={`/app/apis/${row.id}`} className="api-name-link">{row.name}</Link>
        <span className="api-category">{row.category}</span>
      </div>
    )},
    { key: 'version', label: 'Version', render: (row) => <span className="mono">{row.version}</span> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'requests', label: 'Requests', render: (row) => formatRequestCount(row.requestCount) },
    { key: 'score', label: 'Reliability', render: (row) => (
      <span className={`reliability-pill score-${row.reliabilityScore >= 90 ? 'high' : row.reliabilityScore >= 70 ? 'mid' : 'low'}`}>
        {row.reliabilityScore}
      </span>
    )},
  ];

  return (
    <div className="page-container">
      <div className="page-header flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1>APIs</h1>
          <p>Manage and monitor your registered APIs.</p>
        </div>
        <Link to="/app/apis/create">
          <Button icon={Plus}>Create API</Button>
        </Link>
      </div>

      <div className="apis-toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search APIs..." />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'healthy', label: 'Healthy' },
            { value: 'degraded', label: 'Degraded' },
            { value: 'down', label: 'Down' },
          ]}
        />
      </div>

      {filtered.length ? (
        <DataTable
          columns={columns}
          data={filtered}
          onRowClick={(row) => navigate(`/app/apis/${row.id}`)}
          emptyMessage="No APIs found."
        />
      ) : (
        <EmptyState
          icon={Boxes}
          title="No APIs found"
          description="Try adjusting your search or filters, or create a new API."
          action={() => navigate('/app/apis/create')}
          actionLabel="Create API"
        />
      )}
    </div>
  );
}
