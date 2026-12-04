import React, { useRef, useEffect, useState } from 'react';
import Icon from '\.\./\.\./icons/Icon';

export function Dropdown({
  trigger,
  options,
  onSelect,
  placeholder,
  value,
  disabled = false,
  className = '',
  searchable = false,
  maxHeight = 280,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleOptionClick = (option) => {
    if (!option.disabled) {
      onSelect(option.value);
      setIsOpen(false);
      setSearchQuery('');
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setSearchQuery('');
    }
  };

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center justify-between w-full px-4 py-2.5 rounded-input border border-gray-300 bg-white text-brand placeholder:text-gray-400 text-sm
          focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
          disabled:opacity-60 disabled:cursor-not-allowed
          transition-colors`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onKeyDown={handleKeyDown}
      >
        <span>{selectedOption?.label || placeholder || 'Sélectionner...'}</span>
        <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} size={18} className="text-gray-400 ml-2 shrink-0" />
      </button>

      {isOpen && (
        <div
          className="absolute z-[var(--z-dropdown)] mt-1 w-full max-h-[280px] overflow-auto rounded-xl border border-gray-200 bg-white shadow-dropdown"
          role="listbox"
          style={{ maxHeight }}
        >
          {searchable && (
            <div className="p-2 border-b border-gray-100">
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                autoFocus
              />
            </div>
          )}
          <ul role="listbox" className="py-1">
            {filteredOptions.length === 0 ? (
              <li className="px-4 py-3 text-center text-sm text-gray-400">Aucun résultat</li>
            ) : (
              filteredOptions.map((option) => (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={option.value === value}
                  onClick={() => handleOptionClick(option)}
                  className={`flex items-center gap-3 px-4 py-2.5 text-sm ${option.value === value ? 'bg-primary/10 text-primary' : 'text-gray-700 hover:bg-gray-50'} ${option.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${option.danger ? 'text-danger' : ''}`}
                >
                  {option.icon && <Icon name={option.icon} size={18} className="shrink-0" />}
                  <span>{option.label}</span>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Select({
  options,
  onChange,
  value,
  placeholder = 'Sélectionner...',
  disabled = false,
  className = '',
  label,
  error,
  helperText,
  required = false,
  searchable = false,
}) {
  const selectId = label?.toLowerCase().replace(/\s+/g, '-') || 'select';

  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className="label-text">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}
      <Dropdown
        trigger={null}
        options={options}
        onSelect={onChange}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        searchable={searchable}
      />
      {error && <p id={`${selectId}-error`} className="error-text" role="alert">{error}</p>}
      {helperText && !error && <p id={`${selectId}-helper`} className="helper-text">{helperText}</p>}
    </div>
  );
}

export default Dropdown;
