import { useState } from 'react';
import Button from '../../components/common/Button';
import { requestLogs, replayMock } from '../../data/mockData/logs';
import './Replay.css';

const failedRequest = requestLogs.find((l) => l.status >= 500);

function CodeBlock({ data, label }) {
  if (!data) return null;
  return (
    <div className="replay-code-block">
      <span>{label}</span>
      <pre>{typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data)}</pre>
    </div>
  );
}

export default function Replay() {
  const [replayed, setReplaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const log = failedRequest;

  const handleReplay = () => {
    setLoading(true);
    setTimeout(() => {
      setReplaying(true);
      setLoading(false);
    }, 1500);
  };

  if (!log) {
    return <div className="page-container"><p>No failed requests available.</p></div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Request Replay</h1>
        <p>Investigate and simulate replay of failed requests.</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3>Failed Request</h3>
            <p className="text-sm text-muted">{log.method} {log.endpoint}</p>
          </div>
          <div className="replay-status">
            <span className="status-error">{log.status}</span>
            <span className="text-muted">{log.latency} ms</span>
          </div>
        </div>
        <div className="card-body replay-details">
          <CodeBlock data={log.headers} label="Headers" />
          {log.body && <CodeBlock data={log.body} label="Request Body" />}
          <CodeBlock data={log.responseBody} label="Response Body" />
        </div>
        <div className="replay-action">
          <Button onClick={handleReplay} loading={loading} disabled={replayed}>
            {replayed ? 'Replay Complete' : 'Replay Request'}
          </Button>
        </div>
      </div>

      {replayed && (
        <div className="replay-comparison mt-6">
          <h2 className="section-title">Replay Comparison</h2>
          <div className="comparison-grid">
            <div className="comparison-card original">
              <h4>Original</h4>
              <div className="comparison-metrics">
                <div><span>Status</span><strong className="text-danger">{replayMock.original.status}</strong></div>
                <div><span>Latency</span><strong>{replayMock.original.latency} ms</strong></div>
              </div>
            </div>
            <div className="comparison-arrow">→</div>
            <div className="comparison-card replay">
              <h4>Replay</h4>
              <div className="comparison-metrics">
                <div><span>Status</span><strong className="text-success">{replayMock.replay.status}</strong></div>
                <div><span>Latency</span><strong>{replayMock.replay.latency} ms</strong></div>
              </div>
            </div>
          </div>
          <div className="card mt-4">
            <div className="card-header"><h3>Replay Response</h3></div>
            <div className="card-body">
              <pre className="replay-response">{JSON.stringify(replayMock.replayResponseBody, null, 2)}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
