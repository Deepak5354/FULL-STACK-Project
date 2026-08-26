export const teamMembers = [
  {
    id: 'tm-1',
    name: 'Alex Morgan',
    email: 'alex.morgan@company.com',
    role: 'owner',
    status: 'active',
    joinedAt: '2025-06-01',
  },
  {
    id: 'tm-2',
    name: 'Sarah Chen',
    email: 'sarah.chen@company.com',
    role: 'admin',
    status: 'active',
    joinedAt: '2025-08-15',
  },
  {
    id: 'tm-3',
    name: 'James Wilson',
    email: 'james.wilson@company.com',
    role: 'developer',
    status: 'active',
    joinedAt: '2025-11-20',
  },
  {
    id: 'tm-4',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@company.com',
    role: 'developer',
    status: 'active',
    joinedAt: '2026-01-10',
  },
  {
    id: 'tm-5',
    name: 'Michael Park',
    email: 'michael.park@company.com',
    role: 'viewer',
    status: 'pending',
    joinedAt: '2026-08-20',
  },
];

export const roles = [
  { value: 'owner', label: 'Owner', description: 'Full access including billing' },
  { value: 'admin', label: 'Admin', description: 'Manage team and all APIs' },
  { value: 'developer', label: 'Developer', description: 'Create and manage APIs' },
  { value: 'viewer', label: 'Viewer', description: 'Read-only access' },
];
