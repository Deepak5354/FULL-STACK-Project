import './LoadingSkeleton.css';

export default function LoadingSkeleton({ rows = 3, type = 'table' }) {
  if (type === 'cards') {
    return (
      <div className="skeleton-cards">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton-card" />
        ))}
      </div>
    );
  }

  return (
    <div className="skeleton-table">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-row" />
      ))}
    </div>
  );
}
