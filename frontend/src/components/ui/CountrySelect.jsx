import { useState, useRef, useEffect, useMemo } from 'react';
import { FaChevronDown, FaXmark, FaCheck } from 'react-icons/fa6';
import { COUNTRY_PHONE_OPTIONS, getFlagEmoji } from '../../utils/countryOptions';

/**
 * Searchable Autocomplete Country Selector
 *
 * Supports:
 * - Filter while typing
 * - Flag emojis (e.g., 🇱🇰 Sri Lanka, 🇬🇧 United Kingdom)
 * - Keyboard navigation (Up / Down / Enter / Esc)
 * - Controlled value binding (name or code)
 * - Dark & Light mode accessibility
 */
export default function CountrySelect({
  value = '',
  onChange,
  options = COUNTRY_PHONE_OPTIONS,
  valueKey = 'name', // 'name' or 'code'
  placeholder = 'Select country...',
  disabled = false,
  id,
  name,
  required = false,
  className = '',
  error,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Find selected country object
  const selectedCountry = useMemo(() => {
    if (!value) return null;
    return options.find(
      (c) => (valueKey === 'code' ? c.code === value : c.name === value)
    ) || null;
  }, [value, options, valueKey]);

  // Display text when closed vs searching
  const displayValue = isOpen ? searchQuery : selectedCountry ? selectedCountry.name : '';

  // Filtered country list
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const q = searchQuery.toLowerCase().trim();
    return options.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        (c.dialCode && c.dialCode.includes(q))
    );
  }, [options, searchQuery]);

  // Reset highlight index on search change
  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredOptions]);

  // Handle outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (country) => {
    const selectedVal = valueKey === 'code' ? country.code : country.name;
    if (onChange) {
      onChange(selectedVal, country);
    }
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (onChange) {
      onChange('', null);
    }
    setSearchQuery('');
    setIsOpen(true);
    if (inputRef.current) inputRef.current.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') {
        setIsOpen(true);
        setSearchQuery('');
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearchQuery('');
        break;
      case 'Tab':
        setIsOpen(false);
        setSearchQuery('');
        break;
      default:
        break;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          disabled={disabled}
          required={required && !value}
          placeholder={placeholder}
          value={displayValue}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            if (!disabled) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          className={`input-field w-full pr-10 ${
            selectedCountry && !isOpen ? 'pl-9' : ''
          } ${error ? '!border-rose-500' : ''} ${className} dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:placeholder-gray-400`}
        />

        {/* Selected flag preview */}
        {selectedCountry && !isOpen && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base pointer-events-none">
            {getFlagEmoji(selectedCountry.code)}
          </span>
        )}

        {/* Actions (Clear & Chevron) */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-slate-400 dark:text-gray-400">
          {value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-gray-700 hover:text-slate-600 dark:hover:text-gray-200 transition-colors"
              title="Clear selection"
            >
              <FaXmark className="text-xs" />
            </button>
          )}
          <FaChevronDown
            className={`text-xs transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-primary-500' : ''
            }`}
          />
        </div>
      </div>

      {/* Options Dropdown */}
      {isOpen && (
        <ul
          className="absolute z-[100] mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl transition-all duration-200 dark:border-gray-700 dark:bg-gray-800 dark:shadow-2xl"
          role="listbox"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-4 py-3 text-center text-sm text-slate-500 dark:text-gray-400">
              No countries found
            </li>
          ) : (
            filteredOptions.map((country, idx) => {
              const isSelected =
                valueKey === 'code'
                  ? value === country.code
                  : value === country.name;
              const isHighlighted = idx === highlightedIndex;

              return (
                <li
                  key={country.code}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(country)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`flex cursor-pointer items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                    isHighlighted
                      ? 'bg-primary-50 text-primary-900 dark:bg-gray-700 dark:text-white'
                      : 'text-slate-700 dark:text-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="text-base shrink-0">
                      {getFlagEmoji(country.code)}
                    </span>
                    <span className="truncate font-medium">{country.name}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {country.dialCode && (
                      <span className="text-xs font-mono text-slate-400 dark:text-gray-400">
                        {country.dialCode}
                      </span>
                    )}
                    {isSelected && (
                      <FaCheck className="text-xs text-primary-600 dark:text-primary-400" />
                    )}
                  </div>
                </li>
              );
            })
          )}
        </ul>
      )}

      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  );
}
