import { useState, useRef, useEffect, useMemo } from 'react';
import { FaChevronDown, FaPlus, FaCheck, FaTimes, FaTrashAlt, FaPen } from 'react-icons/fa';

/**
 * CreatableSelect - Searchable dropdown that shows already added options and allows
 * picking from the list OR adding a custom new option right away.
 * Displays edit icon to rename any option and delete icon next to unused items.
 */
export default function CreatableSelect({
  id,
  label,
  required,
  value = '',
  onChange,
  options = [],
  placeholder = 'Select or type to add...',
  newOptionPrompt = 'Add new',
  error,
  onDeleteOption,
  onEditOption,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingValue, setEditingValue] = useState(null); // original option being edited
  const [editInput, setEditInput] = useState('');
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const editFieldRef = useRef(null);

  // Normalize options into { value, label, isDeletable, raw }
  const normalizedOptions = useMemo(() => {
    return options.map((opt) => {
      if (typeof opt === 'string') {
        return { value: opt, label: opt, isDeletable: false, raw: opt };
      }
      return {
        value: opt.value || opt.name || opt.label || '',
        label: opt.label || opt.name || opt.value || '',
        isDeletable: !!opt.isDeletable,
        raw: opt,
      };
    }).filter((opt) => opt.value);
  }, [options]);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter existing options
  const filteredOptions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q)
    );
  }, [normalizedOptions, searchTerm]);

  // Check if current search term exactly matches an existing option
  const exactMatchExists = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return false;
    return normalizedOptions.some(
      (opt) => opt.value.toLowerCase() === q || opt.label.toLowerCase() === q
    );
  }, [normalizedOptions, searchTerm]);

  const handleSelect = (selectedVal) => {
    onChange(selectedVal);
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleCreateNew = () => {
    const trimmed = searchTerm.trim();
    if (trimmed) {
      onChange(trimmed);
      setSearchTerm('');
      setIsOpen(false);
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    if (isOpen) {
      setIsOpen(false);
      setSearchTerm('');
    } else {
      setIsOpen(true);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  };

  const handleDeleteItem = (e, opt) => {
    e.stopPropagation();
    if (onDeleteOption) {
      onDeleteOption(opt);
      // If currently selected value was deleted, clear it
      if (value && value.toLowerCase() === opt.value.toLowerCase()) {
        onChange('');
      }
    }
  };

  const startEditing = (e, opt) => {
    e.stopPropagation();
    setEditingValue(opt);
    setEditInput(opt.label || opt.value);
    setTimeout(() => editFieldRef.current?.focus(), 20);
  };

  const saveEdit = (e) => {
    if (e) e.stopPropagation();
    const trimmed = editInput.trim();
    if (trimmed && editingValue && onEditOption) {
      onEditOption(editingValue, trimmed);
      // If current selected value was renamed, update it
      if (value && value.toLowerCase() === editingValue.value.toLowerCase()) {
        onChange(trimmed);
      }
    }
    setEditingValue(null);
    setEditInput('');
  };

  const cancelEdit = (e) => {
    if (e) e.stopPropagation();
    setEditingValue(null);
    setEditInput('');
  };

  return (
    <div className="relative" ref={wrapperRef}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}

      {/* Main trigger / input wrapper */}
      <div
        className={`flex items-center justify-between rounded-xl border bg-white px-3 py-2 text-sm shadow-sm transition dark:bg-gray-800 ${
          error
            ? 'border-rose-400 focus-within:ring-2 focus-within:ring-rose-200'
            : isOpen
            ? 'border-primary-500 ring-2 ring-primary-100 dark:border-primary-400 dark:ring-primary-950/40'
            : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
        }`}
        onClick={() => {
          setIsOpen(true);
          inputRef.current?.focus();
        }}
      >
        <div className="flex-1 min-w-0 pr-2">
          {isOpen ? (
            <input
              ref={inputRef}
              id={id}
              type="text"
              className="w-full border-0 bg-transparent p-0 text-sm font-medium text-gray-900 outline-none placeholder:text-gray-400 focus:ring-0 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (filteredOptions.length > 0) {
                    handleSelect(filteredOptions[0]);
                  } else if (searchTerm.trim()) {
                    handleCreateNew();
                  }
                } else if (e.key === 'Escape') {
                  setIsOpen(false);
                }
              }}
              placeholder={value || placeholder}
              autoFocus
            />
          ) : (
            <span
              className={`block truncate font-medium ${
                value
                  ? 'text-gray-900 dark:text-white'
                  : 'text-gray-400 dark:text-gray-500'
              }`}
            >
              {value || placeholder}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
              title="Clear selection"
            >
              <FaTimes className="text-xs" />
            </button>
          )}
          <button
            type="button"
            onClick={handleToggle}
            className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300 transition-colors"
            title={isOpen ? 'Close options' : 'Open options'}
          >
            <FaChevronDown
              className={`text-xs transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-primary-600 dark:text-primary-400' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-gray-100 bg-white p-1.5 shadow-xl dark:border-gray-700 dark:bg-gray-800 animate-in fade-in zoom-in-95 duration-100">
          {/* Create new option prompt if user typed something not matching existing */}
          {searchTerm.trim() && !exactMatchExists && (
            <button
              type="button"
              onClick={handleCreateNew}
              className="flex w-full items-center gap-2 rounded-lg bg-primary-50/80 px-3 py-2 text-left text-sm font-semibold text-primary-700 hover:bg-primary-100 dark:bg-primary-950/40 dark:text-primary-300 dark:hover:bg-primary-900/60 mb-1 border border-primary-200/60 dark:border-primary-800/40"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-600 text-white">
                <FaPlus className="text-[10px]" />
              </span>
              <span className="truncate">
                {newOptionPrompt}: <strong className="underline decoration-primary-400 font-bold">"{searchTerm.trim()}"</strong>
              </span>
            </button>
          )}

          {/* List existing matching options */}
          {filteredOptions.length > 0 ? (
            <div className="space-y-0.5">
              {filteredOptions.map((opt) => {
                const isSelected = value.toLowerCase() === opt.value.toLowerCase();
                const isItemEditing = editingValue && editingValue.value.toLowerCase() === opt.value.toLowerCase();

                if (isItemEditing) {
                  return (
                    <div
                      key={opt.value}
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1.5 rounded-lg bg-primary-50/70 p-1.5 dark:bg-primary-950/40"
                    >
                      <input
                        ref={editFieldRef}
                        type="text"
                        value={editInput}
                        onChange={(e) => setEditInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            saveEdit(e);
                          } else if (e.key === 'Escape') {
                            e.preventDefault();
                            cancelEdit(e);
                          }
                        }}
                        className="flex-1 rounded border border-primary-300 bg-white px-2 py-1 text-xs font-medium text-gray-900 outline-none dark:border-primary-600 dark:bg-gray-800 dark:text-white"
                        placeholder="Rename option..."
                      />
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="rounded bg-primary-600 px-2 py-1 text-xs font-bold text-white hover:bg-primary-500"
                        title="Save edit"
                      >
                        <FaCheck className="text-[10px]" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
                        title="Cancel edit"
                      >
                        <FaTimes className="text-[10px]" />
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={opt.value}
                    onClick={() => handleSelect(opt.value)}
                    className={`group flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm cursor-pointer transition ${
                      isSelected
                        ? 'bg-primary-50 font-semibold text-primary-900 dark:bg-primary-950/50 dark:text-primary-200'
                        : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      {isSelected && (
                        <FaCheck className="text-xs text-primary-600 dark:text-primary-400 mr-1" />
                      )}
                      {onEditOption && (
                        <button
                          type="button"
                          onClick={(e) => startEditing(e, opt)}
                          className="rounded p-1 text-gray-400 hover:bg-primary-100 hover:text-primary-600 dark:hover:bg-primary-950/60 dark:hover:text-primary-400 transition"
                          title={`Edit / Rename "${opt.label}"`}
                        >
                          <FaPen className="text-[10px]" />
                        </button>
                      )}
                      {opt.isDeletable && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteItem(e, opt)}
                          className="rounded p-1 text-gray-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 transition"
                          title={`Delete unused option "${opt.label}"`}
                        >
                          <FaTrashAlt className="text-[10px]" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : !searchTerm.trim() ? (
            <p className="px-3 py-3 text-center text-xs text-gray-400">
              No options available yet. Type above to add a new one.
            </p>
          ) : exactMatchExists ? null : (
            <p className="px-3 py-1.5 text-xs text-gray-400">
              Press Enter or click above to add this as a new option.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
