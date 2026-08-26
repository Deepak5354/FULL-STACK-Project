import './Input.css';

export default function Input({
  label,
  id,
  error,
  hint,
  className = '',
  ...props
}) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-');

  return (
    <div className={`input-group ${className}`}>
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
        </label>
      )}
      <input id={inputId} className={`input-field ${error ? 'input-error' : ''}`} {...props} />
      {hint && !error && <span className="input-hint">{hint}</span>}
      {error && <span className="input-error-msg" role="alert">{error}</span>}
    </div>
  );
}
