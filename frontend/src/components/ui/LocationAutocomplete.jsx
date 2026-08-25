import { useState, useRef, useEffect, useCallback } from 'react';
import { FaMapMarkerAlt, FaSpinner } from 'react-icons/fa';
import { FaXmark } from 'react-icons/fa6';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const DEBOUNCE_MS = 350;
const MIN_CHARS = 2;

/**
 * Reusable Location Autocomplete powered by OpenStreetMap Nominatim.
 *
 * Props:
 *  - value       : current venue text
 *  - onChange     : (value) => void  — called with the selected display name
 *  - placeholder  : input placeholder
 *  - id / name    : standard input attrs
 *  - className    : extra classes on wrapper
 *  - error        : validation error text
 *  - required     : marks field as required
 *  - disabled     : disables input
 */
export default function LocationAutocomplete({
  value = '',
  onChange,
  placeholder = 'Search for a city or location...',
  id,
  name,
  className = '',
  error,
  required = false,
  disabled = false,
}) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [fetchError, setFetchError] = useState(false);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);
  const timerRef = useRef(null);

  // Sync external value changes (e.g. when editing an event)
  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (q) => {
    // Cancel any in-flight request
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setFetchError(false);

    try {
      const url = `${NOMINATIM_URL}?q=${encodeURIComponent(q)}&format=json&limit=6&addressdetails=1`;
      const res = await fetch(url, {
        headers: { 'Accept-Language': 'en' },
        signal: controller.signal,
      });
      if (!res.ok) throw new Error('Network error');
      const data = await res.json();

      const results = data.map((item) => ({
        name: item.display_name,
        shortName: item.display_name.split(',').slice(0, 3).join(','),
        lat: item.lat,
        lon: item.lon,
        type: item.type,
      }));

      setSuggestions(results);
      setIsOpen(true);
      setHighlightedIndex(results.length > 0 ? 0 : -1);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setFetchError(true);
        setSuggestions([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setFetchError(false);

    // If user clears the input, also clear the selection
    if (!val.trim()) {
      setSuggestions([]);
      setIsOpen(false);
      if (onChange) onChange('');
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    // Debounced fetch
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (val.trim().length >= MIN_CHARS) {
        fetchSuggestions(val.trim());
      } else {
        setSuggestions([]);
        setIsOpen(false);
      }
    }, DEBOUNCE_MS);
  };

  const handleSelect = (suggestion) => {
    setQuery(suggestion.shortName);
    setSuggestions([]);
    setIsOpen(false);
    setHighlightedIndex(-1);
    if (onChange) onChange(suggestion.shortName);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
    setHighlightedIndex(-1);
    if (onChange) onChange('');
    if (inputRef.current) inputRef.current.focus();
  };

  const handleKeyDown = (e) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (query.trim().length >= MIN_CHARS) {
          setIsOpen(true);
        }
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
          handleSelect(suggestions[highlightedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
      case 'Tab':
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
      default:
        break;
    }
  };

  // Scroll highlighted item into view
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
        <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400 dark:text-gray-400 pointer-events-none" />
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          disabled={disabled}
          required={required && !value}
          placeholder={placeholder}
          value={query}
          onChange={handleChange}
          onFocus={() => {
            if (!disabled && query.trim().length >= MIN_CHARS && suggestions.length > 0) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          className={`input-field w-full pl-9 pr-10 ${
            error ? '!border-rose-500' : ''
          } dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:placeholder-gray-400`}
        />

        {/* Right-side actions */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {loading && (
            <FaSpinner className="text-sm animate-spin text-slate-400 dark:text-gray-400" />
          )}
          {value && !loading && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-gray-700 hover:text-slate-600 dark:hover:text-gray-200 transition-colors text-slate-400 dark:text-gray-400"
              title="Clear location"
            >
              <FaXmark className="text-xs" />
            </button>
          )}
        </div>
      </div>

      {/* Suggestions dropdown */}
      {isOpen && (
        <ul
          className="absolute z-[100] mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:shadow-2xl"
          role="listbox"
        >
          {fetchError ? (
            <li className="px-4 py-3 text-center text-sm text-slate-500 dark:text-gray-400">
              Could not fetch locations. Please try again.
            </li>
          ) : suggestions.length === 0 && !loading ? (
            <li className="px-4 py-3 text-center text-sm text-slate-500 dark:text-gray-400">
              No locations found
            </li>
          ) : (
            suggestions.map((s, idx) => {
              const isHighlighted = idx === highlightedIndex;
              return (
                <li
                  key={`${s.lat}-${s.lon}-${idx}`}
                  role="option"
                  aria-selected={isHighlighted}
                  onClick={() => handleSelect(s)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`flex cursor-pointer items-center gap-2.5 px-4 py-2.5 text-sm transition-colors ${
                    isHighlighted
                      ? 'bg-primary-50 text-primary-900 dark:bg-gray-700 dark:text-white'
                      : 'text-slate-700 dark:text-gray-200'
                  }`}
                >
                  <FaMapMarkerAlt className="shrink-0 text-xs text-primary-500 dark:text-primary-400" />
                  <span className="truncate">{s.shortName}</span>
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
