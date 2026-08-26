import './Select.css';

export default function Select({ label, id, options = [], error, className = '', ...props }) {
  const selectId = id || label?.toLowerCase().replace(/\s/g, '-');

  return (
    <div className={`select-group ${className}`}>
      {label && (
        <label htmlFor={selectId} className="select-label">
          {label}
        </label>
      )}
      <select id={selectId} className={`select-field ${error ? 'select-error' : ''}`} {...props}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="select-error-msg" role="alert">{error}</span>}
    </div>
  );
}
