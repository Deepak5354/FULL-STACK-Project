import { AlertTriangle } from 'lucide-react';
import { StatusBadge } from '../../components/common/Badge';
import { contracts } from '../../data/mockData/contracts';
import { formatDateTime } from '../../utils/helpers';
import './Contracts.css';

export default function Contracts() {
  return (
    <div className="page-container">
      <div className="page-header">
        <h1>API Contracts</h1>
        <p>Monitor API response structures for breaking changes.</p>
      </div>

      <div className="contracts-list">
        {contracts.map((contract) => (
          <div key={contract.id} className={`contract-card ${contract.status === 'warning' ? 'has-warning' : ''}`}>
            <div className="contract-header">
              <div>
                <h3>{contract.apiName}</h3>
                <span className="mono text-sm text-muted">{contract.version}</span>
              </div>
              <StatusBadge status={contract.status} />
            </div>
            <p className="contract-checked">Last checked: {formatDateTime(contract.lastChecked)}</p>

            <div className="endpoints-list">
              {contract.endpoints.map((ep) => (
                <div key={ep.path} className={`endpoint-contract ${ep.changeDetected ? 'changed' : ''}`}>
                  <div className="endpoint-contract-header">
                    <code className="mono">{ep.path}</code>
                    {ep.changeDetected && (
                      <span className="change-warning">
                        <AlertTriangle size={14} /> Contract Change Detected
                      </span>
                    )}
                  </div>

                  <div className="schema-comparison">
                    <div className="schema-col">
                      <span className="schema-label">Expected</span>
                      <div className="schema-fields">
                        {ep.expected.map((field) => (
                          <span key={field} className={`schema-field ${!ep.detected.includes(field) ? 'missing' : ''}`}>{field}</span>
                        ))}
                      </div>
                    </div>
                    <div className="schema-col">
                      <span className="schema-label">Detected</span>
                      <div className="schema-fields">
                        {ep.detected.map((field) => (
                          <span key={field} className={`schema-field ${!ep.expected.includes(field) ? 'new' : ''}`}>{field}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
