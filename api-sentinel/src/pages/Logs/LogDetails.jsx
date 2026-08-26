import { useParams, Link } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import { getLogById } from '../../data/mockData/logs';
import { formatDateTime } from '../../utils/helpers';
import './LogDetails.css';

function CodeBlock({ data, label }) {
  if (!data) return null;
  const content = typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data);
  return (
    <div className="code-block">
      <div className="code-block-header">{label}</div>
      <pre>{content}</pre>
    </div>
  );
}

export default function LogDetails() {
  const { id } = useParams();
  const log = getLogById(id);

  if (!log) {
    return (
      <div className="page-container">
        <EmptyState title="Request not found" description="The requested log entry does not exist." />
      </div>
    );
  }

  return (
    <div className="page-container">
      <Link to="/app/logs" className="back-link">← Back to logs</Link>

      <div className="log-header">
        <div className="log-title">
          <span className={`http-method method-${log.method.toLowerCase()}`}>{log.method}</span>
          <h1 className="mono">{log.endpoint}</h1>
        </div>
        <div className="log-status-row">
          <span className={`status-badge status-${log.status >= 500 ? 'error' : log.status >= 400 ? 'warn' : 'ok'}`}>
            {log.status}
          </span>
          <span className="text-muted">{log.latency} ms</span>
          <span className="text-muted">{formatDateTime(log.timestamp)}</span>
        </div>
      </div>

      <div className="grid-2 mt-6">
        <div className="card">
          <div className="card-header"><h3>Request</h3></div>
          <div className="card-body log-details-body">
            <div className="detail-row"><span>URL</span><code>{log.url}</code></div>
            <CodeBlock data={log.headers} label="Headers" />
            {Object.keys(log.query || {}).length > 0 && <CodeBlock data={log.query} label="Query Parameters" />}
            {log.body && <CodeBlock data={log.body} label="Body" />}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Response</h3></div>
          <div className="card-body log-details-body">
            <div className="detail-row"><span>Status</span><strong>{log.status}</strong></div>
            <CodeBlock data={log.responseHeaders} label="Headers" />
            <CodeBlock data={log.responseBody} label="Body" />
          </div>
        </div>
      </div>

      <div className="card mt-6">
        <div className="card-header"><h3>Performance</h3></div>
        <div className="card-body perf-grid">
          <div><span>Total Latency</span><strong>{log.latency} ms</strong></div>
          <div><span>Processing Time</span><strong>{log.processingTime} ms</strong></div>
          <div><span>Response Size</span><strong>{log.responseSize} bytes</strong></div>
        </div>
      </div>
    </div>
  );
}
