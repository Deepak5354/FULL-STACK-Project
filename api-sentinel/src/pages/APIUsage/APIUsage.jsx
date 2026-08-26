import { useEffect, useMemo, useState } from 'react';
import { Activity, CheckCircle2, Play, ShieldCheck, Star, XCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import { StatusBadge } from '../../components/common/Badge';
import { useApp } from '../../hooks/useAppContext';
import { apiKeys as mockKeys, maskKey } from '../../data/mockData/apiKeys';
import { getApiRequest, isBackendEnabled, listApiKeysRequest, listApisRequest, testApiRequest } from '../../services/apiClient';
import './APIUsage.css';

const sampleFor = (endpoint) => endpoint?.method === 'GET' ? '' : JSON.stringify({ amount: 1200, currency: 'INR', customerId: 'CUS_10291' }, null, 2);
const statusLabel = (status) => ({ healthy: 'Healthy', degraded: 'Degraded', unhealthy: 'Unhealthy', timeout: 'Timeout', not_tested: 'Not Tested' }[status] || status);

export default function APIUsage() {
  const { apis: mockApis, apiKeys: contextKeys } = useApp();
  const [apis, setApis] = useState(mockApis);
  const [keys, setKeys] = useState(contextKeys || mockKeys);
  const [selectedApiId, setSelectedApiId] = useState('');
  const [selectedKeyId, setSelectedKeyId] = useState('');
  const [endpointId, setEndpointId] = useState('');
  const [body, setBody] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!isBackendEnabled && apis.length && !selectedApiId) setSelectedApiId(String(apis[0].id));
  }, [apis, selectedApiId]);

  useEffect(() => {
    if (!isBackendEnabled) return;
    Promise.all([listApisRequest(), listApiKeysRequest()])
      .then(([apiResponse, keyResponse]) => {
        const fetchedApis = apiResponse.data || [];
        setApis(fetchedApis);
        setKeys(keyResponse.data || []);
        if (fetchedApis.length) setSelectedApiId(String(fetchedApis[0].id));
      })
      .catch((error) => setLoadError(error.message));
  }, []);

  const selectedApi = apis.find((api) => String(api.id) === selectedApiId);
  const availableKeys = useMemo(() => keys.filter((key) => key.status === 'active' && (!key.apiId || String(key.apiId) === selectedApiId) && (!selectedApi || key.environment === selectedApi.environment)), [keys, selectedApi, selectedApiId]);
  const selectedKey = availableKeys.find((key) => String(key.id) === selectedKeyId) || availableKeys[0];
  const selectedEndpoint = selectedApi?.endpoints?.find((endpoint) => String(endpoint.id) === endpointId) || selectedApi?.endpoints?.[0];

  useEffect(() => {
    if (selectedApi) {
      setEndpointId(String(selectedApi.endpoints?.[0]?.id || ''));
      setBody(sampleFor(selectedApi.endpoints?.[0]));
      setSelectedKeyId('');
      setResult(null);
    }
  }, [selectedApiId]);

  useEffect(() => {
    if (isBackendEnabled && selectedApiId) {
      getApiRequest(selectedApiId).then((response) => setApis((items) => items.map((item) => String(item.id) === selectedApiId ? response.data : item))).catch((error) => setLoadError(error.message));
    }
  }, [selectedApiId]);

  const selectEndpoint = (event) => {
    const next = selectedApi?.endpoints?.find((item) => String(item.id) === event.target.value);
    setEndpointId(event.target.value);
    setBody(sampleFor(next));
  };

  const testApi = async () => {
    if (!selectedApi || !selectedKey || !selectedEndpoint) return;
    setLoading(true);
    setLoadError('');
    try {
      if (!isBackendEnabled) throw new Error('Configure VITE_API_URL to execute a real API request.');
      const response = await testApiRequest(selectedApi.id, { apiKeyId: selectedKey.id, endpointId: selectedEndpoint.id, method: selectedEndpoint.method, body: body ? JSON.parse(body) : undefined });
      setResult(response.data);
      setHistory((items) => [{ ...response.data, path: selectedEndpoint.path, method: selectedEndpoint.method }, ...items].slice(0, 8));
    } catch (error) {
      setLoadError(error.message.includes('Unexpected') ? 'Request body must be valid JSON.' : error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!selectedApi) return <div className="page-container"><div className="page-header"><h1>API Usage</h1><p>Create an API first to use the testing workspace.</p></div></div>;

  return <div className="page-container usage-page">
    <div className="page-header"><h1>API Usage</h1><p>Test an authorized API key against one of your registered endpoints.</p></div>
    <section className="usage-selection card">
      <div className="card-body">
        <div className="usage-section-heading"><div><span className="eyebrow">01 / Select an API</span><h2>Which API do you want to use?</h2></div><Activity size={22} /></div>
        <div className="api-choice-grid">{apis.map((api, index) => <button type="button" key={api.id} className={`api-choice ${String(api.id) === selectedApiId ? 'selected' : ''}`} onClick={() => setSelectedApiId(String(api.id))}><div className="api-choice-top">{index === 0 && <span className="recommended"><Star size={13} /> Recommended</span>}<StatusBadge status={api.status} /></div><strong>{api.name}</strong><span>{api.environment} · {api.version}</span><small>Reliability {api.reliabilityScore}/100</small></button>)}</div>
        <div className="usage-divider" />
        <div className="usage-section-heading"><div><span className="eyebrow">02 / Authorize</span><h2>Select an active API key</h2></div><ShieldCheck size={22} /></div>
        <div className="key-options">{availableKeys.map((key) => <label key={key.id} className={`key-option ${String(selectedKey?.id) === String(key.id) ? 'selected' : ''}`}><input type="radio" name="usage-key" checked={String(selectedKey?.id) === String(key.id)} onChange={() => setSelectedKeyId(String(key.id))} /><span><strong>{key.name}</strong><small>{key.prefix ? maskKey(key.prefix, key.suffix) : 'Encrypted credential'} · {key.environment}</small></span><StatusBadge status={key.status} /></label>)}{!availableKeys.length && <p className="text-muted">No active key is available for this API and environment.</p>}</div>
      </div>
    </section>

    <section className="usage-console card">
      <div className="card-body"><div className="usage-section-heading"><div><span className="eyebrow">03 / Test</span><h2>Sample request</h2></div><span className="sample-badge">Test data only</span></div>
        <div className="selected-summary"><strong>{selectedApi.name}</strong><span>{selectedKey?.name || 'No key selected'}</span></div>
        <div className="console-line"><label>Endpoint<select value={selectedEndpoint?.id || ''} onChange={selectEndpoint}>{selectedApi.endpoints?.map((endpoint) => <option value={endpoint.id} key={endpoint.id}>{endpoint.method} {endpoint.path}</option>)}</select></label></div>
        {selectedEndpoint?.method !== 'GET' && <label className="usage-field">Request body<textarea rows="7" value={body} onChange={(event) => setBody(event.target.value)} /></label>}
        {!isBackendEnabled && <p className="usage-notice">Real API testing is unavailable until <span className="mono">VITE_API_URL</span> is configured and the Sentinel backend is running.</p>}
        {loadError && <p className="usage-error">{loadError}</p>}
        <Button icon={Play} loading={loading} disabled={!selectedKey || !selectedEndpoint || !isBackendEnabled} onClick={testApi}>Test API</Button>
      </div>
      {result && <div className="usage-result"><div className="result-status"><div className={`result-icon ${result.status}`}>{result.status === 'healthy' ? <CheckCircle2 /> : <XCircle />}</div><div><span>API test result</span><h2>{statusLabel(result.status)}</h2></div><strong>{result.statusCode || 'TIMEOUT'}</strong><strong>{result.latency} ms</strong></div><div className="health-metrics"><div><span>HTTP Status</span><strong>{result.statusCode || 'No response'}</strong></div><div><span>Response Size</span><strong>{(result.responseSize / 1024).toFixed(1)} KB</strong></div><div><span>API Key</span><strong>{result.statusCode === 401 ? 'Invalid' : 'Valid'}</strong></div><div><span>Last Checked</span><strong>Just now</strong></div></div><pre className="usage-response">{typeof result.body === 'string' ? result.body : JSON.stringify(result.body, null, 2)}</pre></div>}
    </section>

    <section className="usage-health card"><div className="card-header"><h2>API Health</h2><span className={`health-pill ${result?.status || selectedApi.status}`}>{statusLabel(result?.status || selectedApi.status)}</span></div><div className="health-overview">{[['Uptime', `${selectedApi.uptime}%`], ['Latency', result ? `${result.latency} ms` : `${selectedApi.latency} ms`], ['Reliability', `${selectedApi.reliabilityScore}/100`], ['Error Rate', `${selectedApi.errorRate}%`], ['Timeout Rate', `${selectedApi.timeoutRate}%`], ['Environment', selectedApi.environment]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></section>
    {history.length > 0 && <section className="usage-history"><h2 className="section-title">Recent API Usage</h2><div className="history-table">{history.map((item, index) => <div key={`${item.timestamp}-${index}`}><span>{new Date(item.timestamp).toLocaleTimeString()}</span><span className="mono">{item.method} {item.path}</span><strong className={`health-text-${item.status}`}>{item.statusCode || 'TIMEOUT'}</strong><span>{item.latency} ms</span></div>)}</div></section>}
  </div>;
}
