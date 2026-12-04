import React from 'react';

export function Input({
  label,
  error,
  helperText,
  id,
  className = '',
  disabled = false,
  required = false,
  ...props
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="label-text">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <input
        id={inputId}
        disabled={disabled}
        required={required}
        className={`field-control ${error ? 'field-error' : ''}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        {...props}
      />
      {error && (
        <p id={`${inputId}-error`} className="error-text" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${inputId}-helper`} className="helper-text">
          {helperText}
        </p>
      )}
    </div>
  );
}

export function Textarea({
  label,
  error,
  helperText,
  id,
  className = '',
  disabled = false,
  required = false,
  rows = 4,
  ...props
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="label-text">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <textarea
        id={inputId}
        disabled={disabled}
        required={required}
        rows={rows}
        className={`field-control ${error ? 'field-error' : ''} resize-y`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
        {...props}
      />
      {error && (
        <p id={`${inputId}-error`} className="error-text" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${inputId}-helper`} className="helper-text">
          {helperText}
        </p>
      )}
    </div>
  );
}

export function Select({
  label,
  error,
  helperText,
  id,
  options = [],
  className = '',
  disabled = false,
  required = false,
  placeholder = 'Sélectionner...',
  ...props
}) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className="label-text">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <select
        id={selectId}
        disabled={disabled}
        required={required}
        className={`field-control ${error ? 'field-error' : ''} appearance-none bg-no-repeat bg-right pr-10`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${selectId}-error` : helperText ? `${selectId}-helper` : undefined}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23777777' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
          backgroundPosition: 'right 0.75rem center',
          backgroundSize: '1.25rem',
        }}
        {...props}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="error-text" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${selectId}-helper`} className="helper-text">
          {helperText}
        </p>
      )}
    </div>
  );
}

export function Checkbox({
  label,
  id,
  className = '',
  disabled = false,
  required = false,
  ...props
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <input
        type="checkbox"
        id={inputId}
        disabled={disabled}
        required={required}
        className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-2 focus:ring-primary/20 transition-colors"
        {...props}
      />
      {label && (
        <label htmlFor={inputId} className="text-sm text-brand cursor-pointer select-none">
          {label}
        </label>
      )}
    </div>
  );
}

export function RadioGroup({
  label,
  options = [],
  name,
  value,
  onChange,
  className = '',
  disabled = false,
  required = false,
  inline = false,
}) {
  return (
    <fieldset className={className}>
      {label && <legend className="label-text">{label}</legend>}
      <div className={`flex gap-6 ${inline ? 'flex-wrap' : 'flex-col'}`}>
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              disabled={disabled}
              required={required}
              className="h-4 w-4 border-gray-300 text-primary focus:ring-2 focus:ring-primary/20"
            />
            <span className="text-sm text-brand">{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FormField({
  label,
  children,
  error,
  helperText,
  className = '',
  required = false,
}) {
  const fieldId = label?.toLowerCase().replace(/\s+/g, '-') || 'field';

  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="label-text">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <div id={fieldId}>{children}</div>
      {error && (
        <p id={`${fieldId}-error`} className="error-text" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={`${fieldId}-helper`} className="helper-text">
          {helperText}
        </p>
      )}
    </div>
  );
}
