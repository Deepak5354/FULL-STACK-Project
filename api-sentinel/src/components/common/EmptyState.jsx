import './EmptyState.css';
import Button from './Button';

export default function EmptyState({ icon: Icon, title, description, action, actionLabel }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={48} className="empty-icon" aria-hidden="true" />}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && actionLabel && (
        <Button onClick={action}>{actionLabel}</Button>
      )}
    </div>
  );
}
