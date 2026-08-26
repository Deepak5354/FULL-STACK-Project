import { useState } from 'react';
import { Plus, Key } from 'lucide-react';
import Button from '../../components/common/Button';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { ConfirmModal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../hooks/useAppContext';
import { maskKey } from '../../data/mockData/apiKeys';
import { formatDate, formatDateTime } from '../../utils/helpers';
import './APIKeys.css';

export default function APIKeys() {
  const { apiKeys, addApiKey, revokeApiKey, addToast } = useApp();
  const [createOpen, setCreateOpen] = useState(false);
  const [revokeId, setRevokeId] = useState(null);
  const [form, setForm] = useState({ name: '', environment: 'production' });

  const handleCreate = () => {
    if (!form.name.trim()) return;
    addApiKey(form);
    addToast('API key created successfully!');
    setCreateOpen(false);
    setForm({ name: '', environment: 'production' });
  };

  const handleRevoke = () => {
    revokeApiKey(revokeId);
    addToast('API key revoked.', 'info');
    setRevokeId(null);
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'key', label: 'Key', render: (row) => (
      <code className="key-mask">{maskKey(row.prefix, row.suffix)}</code>
    )},
    { key: 'environment', label: 'Environment', render: (row) => (
      <span className="env-tag">{row.environment}</span>
    )},
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'created', label: 'Created', render: (row) => formatDate(row.createdAt) },
    { key: 'lastUsed', label: 'Last Used', render: (row) => row.lastUsed ? formatDateTime(row.lastUsed) : 'Never' },
    { key: 'actions', label: '', render: (row) => row.status === 'active' ? (
      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setRevokeId(row.id); }}>Revoke</Button>
    ) : null },
  ];

  return (
    <div className="page-container">
      <div className="page-header flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1>API Keys</h1>
          <p>Manage API keys for your applications.</p>
        </div>
        <Button icon={Plus} onClick={() => setCreateOpen(true)}>Create API Key</Button>
      </div>

      {apiKeys.length ? (
        <DataTable columns={columns} data={apiKeys} />
      ) : (
        <EmptyState icon={Key} title="No API keys" description="Create your first API key to get started." action={() => setCreateOpen(true)} actionLabel="Create API Key" />
      )}

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create API Key"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create Key</Button>
          </>
        }
      >
        <Input label="Key Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Production Backend" />
        <Select label="Environment" value={form.environment} onChange={(e) => setForm({ ...form, environment: e.target.value })} options={[
          { value: 'production', label: 'Production' },
          { value: 'staging', label: 'Staging' },
          { value: 'sandbox', label: 'Sandbox' },
        ]} />
      </Modal>

      <ConfirmModal
        isOpen={!!revokeId}
        onClose={() => setRevokeId(null)}
        onConfirm={handleRevoke}
        title="Revoke API Key"
        message="Are you sure you want to revoke this API key? This action cannot be undone."
        confirmLabel="Revoke Key"
        danger
      />
    </div>
  );
}
