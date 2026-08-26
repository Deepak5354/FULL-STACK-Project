import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Settings, Key, FileText, Play, Clock, ShieldCheck } from 'lucide-react';
import Button from '../../components/common/Button';
import MetricCard from '../../components/common/MetricCard';
import DataTable from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/Badge';
import { LatencyChart, ErrorRateChart, RequestVolumeChart } from '../../components/charts/Charts';
import EmptyState from '../../components/common/EmptyState';
import { useApp } from '../../hooks/useAppContext';
import { incidents } from '../../data/mockData/incidents';
import { requestLogs } from '../../data/mockData/logs';
import { formatRequestCount } from '../../data/mockData/apis';
import { getApiRequest, isBackendEnabled, testApiRequest } from '../../services/apiClient';
import './APIDetails.css';

export default function APIDetails() {
  const { id } = useParams();
  const { apis } = useApp();
  const [loadedApi, setLoadedApi] = useState(null);
  const api = loadedApi || apis.find((a) => String(a.id) === id);
  useEffect(() => {
    if (isBackendEnabled) getApiRequest(id).then((response) => setLoadedApi(response.data)).catch(() => {});
  }, [id]);
  const [selectedEndpoint, setSelectedEndpoint] = useState(null);
  const [method, setMethod] = useState('GET');
  const [headers, setHeaders] = useState('{\n  "Content-Type": "application/json"\n}');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [requestError, setRequestError] = useState('');
  const [history, setHistory] = useState([]);

  if (!api) {
    return (
      <div className="page-container">
        <EmptyState title="API not found" description="The requested API does not exist." />
      </div>
    );
  }

  const apiIncidents = incidents.filter((i) => i.apiId === id).slice(0, 3);
  const apiLogs = requestLogs.filter((l) => l.apiId === id).slice(0, 5);

  const endpoint = selectedEndpoint || api.endpoints[0];
  const sendRequest = async () => {
    if (!isBackendEnabled) {
      setRequestError('Configure VITE_API_URL to send real requests through the Sentinel backend.');
      return;
    }
    if (!endpoint) {
      setRequestError('Register an endpoint before testing this API.');
      return;
    }
    setSending(true);
    setRequestError('');
    try {
      const response = await testApiRequest(id, {
        endpointId: endpoint.id,
        method,
        headers: headers ? JSON.parse(headers) : {},
        body: body ? JSON.parse(body) : undefined,
      });
      setResult(response.data);
      setHistory((items) => [{ ...response.data, method, path: endpoint.path }, ...items].slice(0, 5));
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setSending(false);
    }
  };

  const endpointColumns = [
    { key: 'method', label: 'Method', render: (row) => <span className={`http-method method-${row.method.toLowerCase()}`}>{row.method}</span> },
    { key: 'path', label: 'Endpoint', render: (row) => <span className="mono">{row.path}</span> },
    { key: 'requests', label: 'Requests', render: (row) => formatRequestCount(row.requests) },
    { key: 'latency', label: 'Avg Latency', render: (row) => `${row.avgLatency} ms` },
  ];

  return (
    <div className="page-container">
      <div className="api-details-header">
        <div>
          <div className="api-title-row">
            <h1>{api.name}</h1>
            <span className="mono api-version">{api.version}</span>
            <StatusBadge status={api.status} />
          </div>
          <p>{api.description}</p>
        </div>
        <div className="api-actions">
          <Button variant="secondary" icon={Settings}>Configure</Button>
          <Link to="/app/api-keys"><Button variant="secondary" icon={Key}>API Keys</Button></Link>
          <Link to="/app/logs"><Button variant="secondary" icon={FileText}>Logs</Button></Link>
        </div>
      </div>

      <div className="reliability-section card mt-6">
        <div className="card-body">
          <div className="reliability-header">
            <div>
              <span className="reliability-label">Reliability Score</span>
              <div className={`reliability-big score-${api.reliabilityScore >= 90 ? 'high' : api.reliabilityScore >= 70 ? 'mid' : 'low'}`}>
                {api.reliabilityScore} <span>/ 100</span>
              </div>
            </div>
            <div className="reliability-metrics">
              <div><span>Availability</span><strong>{api.uptime}%</strong></div>
              <div><span>Error Rate</span><strong>{api.errorRate}%</strong></div>
              <div><span>Avg Latency</span><strong>{api.latency} ms</strong></div>
              <div><span>Timeout Rate</span><strong>{api.timeoutRate}%</strong></div>
            </div>
          </div>
        </div>
      </div>

      <section className="api-console card mt-6">
        <div className="card-body">
          <div className="console-heading">
            <div><h2>API Console</h2><p className="text-muted text-sm">Send a request through the Sentinel backend to the registered endpoint.</p></div>
            <ShieldCheck size={20} aria-hidden="true" />
          </div>
          {!isBackendEnabled && <div className="console-notice">Real request mode is disabled until <span className="mono">VITE_API_URL</span> is configured.</div>}
          <div className="console-controls">
            <label>Method<select value={method} onChange={(event) => setMethod(event.target.value)}>{['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((value) => <option key={value}>{value}</option>)}</select></label>
            <label className="console-endpoint">Endpoint<select value={endpoint?.id || ''} onChange={(event) => setSelectedEndpoint(api.endpoints.find((item) => String(item.id) === event.target.value))}>{api.endpoints.map((item) => <option key={item.id} value={item.id}>{item.method} {item.path}</option>)}</select></label>
          </div>
          <label className="console-body-label">Request headers <textarea value={headers} onChange={(event) => setHeaders(event.target.value)} rows="4" /></label>
          <label className="console-body-label">Request body <textarea value={body} onChange={(event) => setBody(event.target.value)} placeholder={'{\n  "example": true\n}'} rows="5" /></label>
          {requestError && <p className="console-error">{requestError}</p>}
          <Button icon={Play} loading={sending} onClick={sendRequest} disabled={!endpoint}>Send request</Button>
        </div>
        {result && <div className="console-result">
          <div className="result-header"><div><span className={`health-dot health-${result.status}`} /> <strong>{result.status.toUpperCase()}</strong><span className="text-muted"> {result.statusCode || 'TIMEOUT'}</span></div><span><Clock size={14} /> {result.latency} ms</span></div>
          <div className="health-check-grid"><span>HTTP status <strong>{result.healthDetails.httpStatus}</strong></span><span>Latency <strong>{result.healthDetails.latency}</strong></span><span>Timeout <strong>{result.healthDetails.timeout}</strong></span><span>Response <strong>{result.healthDetails.response}</strong></span></div>
          <pre className="console-response">{typeof result.body === 'string' ? result.body : JSON.stringify(result.body, null, 2)}</pre>
        </div>}
      </section>

      {history.length > 0 && <section className="mt-6"><h2 className="section-title">Recent Console Requests</h2><div className="console-history">{history.map((item, index) => <div key={`${item.timestamp}-${index}`}><span>{new Date(item.timestamp).toLocaleTimeString()}</span><span className="mono">{item.method} {item.path}</span><strong className={`health-text-${item.status}`}>{item.statusCode || 'TIMEOUT'}</strong><span>{item.latency} ms</span></div>)}</div></section>}

      <div className="grid-3 mt-6">
        <RequestVolumeChart defaultRange="6h" />
      </div>
      <div className="grid-2 mt-4">
        <LatencyChart defaultRange="6h" />
        <ErrorRateChart defaultRange="6h" />
      </div>

      <div className="mt-6">
        <h2 className="section-title">Recent Incidents</h2>
        {apiIncidents.length ? (
          <div className="incident-mini-list">
            {apiIncidents.map((inc) => (
              <Link key={inc.id} to={`/app/incidents/${inc.id}`} className="incident-mini-card">
                <StatusBadge status={inc.severity} />
                <span>{inc.title}</span>
                <span className="text-muted text-sm">{inc.duration}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted text-sm">No recent incidents.</p>
        )}
      </div>

      <div className="mt-6">
        <h2 className="section-title">Endpoints</h2>
        <DataTable columns={endpointColumns} data={api.endpoints} emptyMessage="No endpoints configured." />
      </div>

      <div className="mt-6">
        <h2 className="section-title">API Configuration</h2>
        <dl className="config-grid">
          <dt>Base URL</dt><dd className="mono">{api.baseUrl}</dd>
          <dt>Environment</dt><dd>{api.environment}</dd>
          <dt>Health Check</dt><dd className="mono">{api.healthCheckUrl}</dd>
          <dt>Check Frequency</dt><dd>{api.checkFrequency}</dd>
          <dt>Latency Threshold</dt><dd>{api.latencyThreshold} ms</dd>
          <dt>Error Threshold</dt><dd>{api.errorThreshold}%</dd>
        </dl>
      </div>
    </div>
  );
}
