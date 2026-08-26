import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import Button from '../../components/common/Button';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { StatusBadge } from '../../components/common/Badge';
import { useApp } from '../../hooks/useAppContext';
import { roles } from '../../data/mockData/team';
import { formatDate } from '../../utils/helpers';
import './Team.css';

export default function Team() {
  const { team, inviteMember, addToast } = useApp();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'developer' });

  const handleInvite = () => {
    if (!form.name.trim() || !form.email.trim()) return;
    inviteMember(form);
    addToast('Invitation sent!');
    setInviteOpen(false);
    setForm({ name: '', email: '', role: 'developer' });
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', render: (row) => (
      <span className="role-tag">{row.role}</span>
    )},
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'joined', label: 'Joined', render: (row) => formatDate(row.joinedAt) },
  ];

  return (
    <div className="page-container">
      <div className="page-header flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1>Team</h1>
          <p>Manage team members and roles.</p>
        </div>
        <Button icon={UserPlus} onClick={() => setInviteOpen(true)}>Invite Member</Button>
      </div>

      <DataTable columns={columns} data={team} />

      <Modal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Team Member"
        footer={
          <>
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button onClick={handleInvite}>Send Invitation</Button>
          </>
        }
      >
        <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
        <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@company.com" />
        <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} options={roles.map((r) => ({ value: r.value, label: r.label }))} />
      </Modal>
    </div>
  );
}
