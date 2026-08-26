import { createContext, useContext, useState, useCallback } from 'react';
import { apis as initialApis } from '../data/mockData/apis';
import { apiKeys as initialApiKeys } from '../data/mockData/apiKeys';
import { teamMembers as initialTeam } from '../data/mockData/team';
import { addEndpointRequest, createApiRequest, isBackendEnabled, loginRequest, registerRequest, setToken } from '../services/apiClient';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [apis, setApis] = useState(initialApis);
  const [apiKeys, setApiKeys] = useState(initialApiKeys);
  const [team, setTeam] = useState(initialTeam);
  const [toasts, setToasts] = useState([]);

  const login = useCallback(async (email, password, name) => {
    if (isBackendEnabled) {
      const response = await loginRequest({ email, password });
      setToken(response.data.token);
      setUser(response.data.user);
      return response.data.user;
    }

    const mockUser = { email, name: name || email.split('@')[0] };
    setUser(mockUser);
    return mockUser;
  }, []);

  const register = useCallback(async (account) => {
    if (isBackendEnabled) {
      const response = await registerRequest(account);
      setToken(response.data.token);
      setUser(response.data.user);
      return response.data.user;
    }

    const mockUser = { email: account.email, name: account.name };
    setUser(mockUser);
    return mockUser;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const addApi = useCallback(async (api) => {
    if (isBackendEnabled) {
      const response = await createApiRequest(api);
      const createdApi = response.data;
      if (api.endpointPath) {
        const endpointResponse = await addEndpointRequest(createdApi.id, {
          method: api.endpointMethod || 'GET',
          path: api.endpointPath,
        });
        createdApi.endpoints = [endpointResponse.data];
      }
      setApis((prev) => [...prev, createdApi]);
      return createdApi;
    }

    const newApi = {
      ...api,
      id: `api-${Date.now()}`,
      status: 'healthy',
      uptime: 100,
      latency: 0,
      errorRate: 0,
      timeoutRate: 0,
      reliabilityScore: 100,
      requestCount: 0,
      endpoints: api.endpointPath ? [{
        id: `endpoint-${Date.now()}`,
        method: api.endpointMethod || 'GET',
        path: api.endpointPath,
        requests: 0,
        avgLatency: 0,
      }] : [],
    };
    setApis((prev) => [...prev, newApi]);
    return newApi;
  }, []);

  const addApiKey = useCallback((key) => {
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const prefix = key.environment === 'production' ? 'sk_live_' : 'sk_test_';
    const newKey = {
      id: `key-${Date.now()}`,
      ...key,
      prefix,
      suffix,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastUsed: null,
    };
    setApiKeys((prev) => [...prev, newKey]);
    return newKey;
  }, []);

  const revokeApiKey = useCallback((id) => {
    setApiKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: 'revoked' } : k))
    );
  }, []);

  const inviteMember = useCallback((member) => {
    const newMember = {
      id: `tm-${Date.now()}`,
      ...member,
      status: 'pending',
      joinedAt: new Date().toISOString().split('T')[0],
    };
    setTeam((prev) => [...prev, newMember]);
    return newMember;
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        apis,
        addApi,
        apiKeys,
        addApiKey,
        revokeApiKey,
        team,
        inviteMember,
        toasts,
        addToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
