const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
export const isBackendEnabled = Boolean(import.meta.env.VITE_API_URL);

export function getToken() {
  return localStorage.getItem('api_sentinel_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('api_sentinel_token', token);
  else localStorage.removeItem('api_sentinel_token');
}

export async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error('API Sentinel backend is unavailable. Start the backend and check its database connection.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = response.status;
    error.errors = data.errors;
    throw error;
  }

  return data;
}

export function loginRequest(credentials) {
  return apiRequest('/auth/login', { method: 'POST', body: credentials });
}

export function registerRequest(account) {
  return apiRequest('/auth/register', { method: 'POST', body: account });
}

export function testApiRequest(apiId, request) {
  return apiRequest(`/apis/${apiId}/test`, { method: 'POST', body: request });
}

export function createApiRequest(api) {
  return apiRequest('/apis', { method: 'POST', body: api });
}

export function getApiRequest(apiId) {
  return apiRequest(`/apis/${apiId}`);
}

export function listApisRequest() {
  return apiRequest('/apis?limit=100');
}

export function listApiKeysRequest() {
  return apiRequest('/api-keys');
}

export function addEndpointRequest(apiId, endpoint) {
  return apiRequest(`/apis/${apiId}/endpoints`, { method: 'POST', body: endpoint });
}

export default apiRequest;
