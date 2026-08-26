export const contracts = [
  {
    id: 'contract-1',
    apiId: 'api-2',
    apiName: 'Users API',
    version: 'v2',
    status: 'warning',
    lastChecked: '2026-08-25T14:00:00Z',
    endpoints: [
      {
        path: 'GET /users/:id',
        status: 'warning',
        expected: ['id', 'name', 'email'],
        detected: ['id', 'name', 'contactEmail'],
        changeDetected: true,
      },
      {
        path: 'GET /users',
        status: 'valid',
        expected: ['users', 'total', 'page'],
        detected: ['users', 'total', 'page'],
        changeDetected: false,
      },
    ],
  },
  {
    id: 'contract-2',
    apiId: 'api-1',
    apiName: 'Payment API',
    version: 'v2',
    status: 'valid',
    lastChecked: '2026-08-25T14:00:00Z',
    endpoints: [
      {
        path: 'POST /payments',
        status: 'valid',
        expected: ['id', 'status', 'amount', 'currency'],
        detected: ['id', 'status', 'amount', 'currency'],
        changeDetected: false,
      },
      {
        path: 'POST /refunds',
        status: 'valid',
        expected: ['id', 'paymentId', 'amount', 'status'],
        detected: ['id', 'paymentId', 'amount', 'status'],
        changeDetected: false,
      },
    ],
  },
  {
    id: 'contract-3',
    apiId: 'api-3',
    apiName: 'Orders API',
    version: 'v3',
    status: 'valid',
    lastChecked: '2026-08-25T13:30:00Z',
    endpoints: [
      {
        path: 'POST /orders',
        status: 'valid',
        expected: ['id', 'status', 'items', 'customerId'],
        detected: ['id', 'status', 'items', 'customerId'],
        changeDetected: false,
      },
    ],
  },
  {
    id: 'contract-4',
    apiId: 'api-8',
    apiName: 'Authentication API',
    version: 'v3',
    status: 'warning',
    lastChecked: '2026-08-25T14:00:00Z',
    endpoints: [
      {
        path: 'POST /token',
        status: 'warning',
        expected: ['access_token', 'token_type', 'expires_in'],
        detected: ['access_token', 'token_type', 'expires_in', 'scope'],
        changeDetected: true,
      },
    ],
  },
];

export function getContractById(id) {
  return contracts.find((c) => c.id === id);
}
