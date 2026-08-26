import { useParams, Link } from 'react-router-dom';
import { SeverityBadge, StatusBadge } from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { getIncidentById } from '../../data/mockData/incidents';
import { formatTime } from '../../utils/helpers';
import './IncidentDetails.css';

export default function IncidentDetails() {
  const { id } = useParams();
  const incident = getIncidentById(id);

  if (!incident) {
    return (
      <div className="page-container">
        <EmptyState title="Incident not found" description="The requested incident does not exist." />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="incident-header">
        <div>
          <Link to="/app/incidents" className="back-link">← Back to incidents</Link>
          <div className="incident-title-row">
            <h1>{incident.apiName}</h1>
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
          </div>
          <h2 className="incident-subtitle">{incident.title}</h2>
        </div>
        <div className="incident-meta">
          <div><span>Started</span><strong>{formatTime(incident.startedAt)}</strong></div>
          <div><span>Duration</span><strong>{incident.duration}</strong></div>
        </div>
      </div>

      <div className="grid-2 mt-6">
        <div className="card">
          <div className="card-header"><h3>What Happened?</h3></div>
          <div className="card-body">
            <p className="incident-desc">{incident.description}</p>
            <div className="error-rate-change">
              <span>Error rate increased:</span>
              <strong>{incident.errorRateBefore}% → {incident.errorRateAfter}%</strong>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Impact</h3></div>
          <div className="card-body impact-grid">
            <div><span>Affected Requests</span><strong>{incident.affectedRequests.toLocaleString()}</strong></div>
            <div><span>Failed Requests</span><strong>{incident.failedRequests.toLocaleString()}</strong></div>
            <div className="impact-endpoints">
              <span>Affected Endpoints</span>
              <div>{incident.affectedEndpoints.map((ep) => (
                <code key={ep} className="endpoint-tag">{ep}</code>
              ))}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-6">
        <div className="card-header"><h3>Possible Causes</h3></div>
        <div className="card-body">
          <ul className="causes-list">
            {incident.causes.map((cause, i) => (
              <li key={i}>{cause}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card mt-6">
        <div className="card-header"><h3>Timeline</h3></div>
        <div className="card-body">
          <div className="timeline">
            {incident.timeline.map((event, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-marker" />
                <div className="timeline-content">
                  <time>{event.time}</time>
                  <p>{event.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
