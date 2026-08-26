import { AlertCircle } from 'lucide-react';
import Button from './Button';
import './ErrorState.css';

export default function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="error-state">
      <AlertCircle size={48} className="error-icon" aria-hidden="true" />
      <h3>{title}</h3>
      <p>{message || 'Unable to load data. Please try again.'}</p>
      {onRetry && <Button onClick={onRetry}>Retry</Button>}
    </div>
  );
}
