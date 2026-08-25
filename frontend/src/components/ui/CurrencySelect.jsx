import { useState, useRef, useEffect, useMemo } from 'react';
import { FaChevronDown, FaXmark, FaCheck } from 'react-icons/fa6';
import { CURRENCY_OPTIONS, getFlagEmoji } from '../../utils/countryOptions';

/**
 * Searchable Currency Select with country flags, ISO codes, and symbols.
 *
 * Props:
 *  - value       : selected currency code (e.g. 'LKR')
 *  - onChange     : (code) => void
 *  - placeholder  : input placeholder
 *  - id / name    : standard input attrs
 *  - className    : extra classes
 *  - error        : validation error text
 *  - disabled     : disables input
 */
export default function CurrencySelect({
  value = '',
  onChange,
  placeholder = 'Select currency...',
  id,
  name,
  className = '',
  error,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const selected = useMemo(
    () => CURRENCY_OPTIONS.find((c) => c.code === value) || null,
    [value]
  );

  const displayValue = isOpen ? searchQuery : selected ? `${selected.code} — ${selected.name}` : '';

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return CURRENCY_OPTIONS;
    const q = searchQuery.toLowerCase().trim();
    return CURRENCY_OPTIONS.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [filtered]);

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

  const handleSelect = (currency) => {
    if (onChange) onChange(currency.code);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (onChange) onChange('');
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
          prev < filtered.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : filtered.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (filtered[highlightedIndex]) {
          handleSelect(filtered[highlightedIndex]);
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

  useEffect(() => {
    if (highlightedIndex < 0) return;
    const list = containerRef.current?.querySelector('[role="listbox"]');
    if (!list) return;
    const item = list.children[highlightedIndex];
    if (item) item.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex]);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          disabled={disabled}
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
            selected && !isOpen ? 'pl-12' : ''
          } ${error ? '!border-rose-500' : ''} dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:placeholder-gray-400`}
        />

        {/* Selected flag preview */}
        {selected && !isOpen && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base pointer-events-none">
            {getFlagEmoji(selected.flag || selected.code)}
          </span>
        )}

        {/* Actions */}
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

      {/* Dropdown */}
      {isOpen && (
        <ul
          className="absolute z-[100] mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:shadow-2xl"
          role="listbox"
        >
          {filtered.length === 0 ? (
            <li className="px-4 py-3 text-center text-sm text-slate-500 dark:text-gray-400">
              No currencies found
            </li>
          ) : (
            filtered.map((currency, idx) => {
              const isSelected = value === currency.code;
              const isHighlighted = idx === highlightedIndex;
              return (
                <li
                  key={currency.code}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(currency)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`flex cursor-pointer items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                    isHighlighted
                      ? 'bg-primary-50 text-primary-900 dark:bg-gray-700 dark:text-white'
                      : 'text-slate-700 dark:text-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="text-base shrink-0">
                      {getFlagEmoji(currency.flag || currency.code)}
                    </span>
                    <span className="truncate font-medium">
                      {currency.code} — {currency.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono text-slate-400 dark:text-gray-400">
                      {currency.symbol}
                    </span>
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
