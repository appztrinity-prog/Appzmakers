import { useState, useId } from 'react';
import { FaPlus, FaTimes } from 'react-icons/fa';

/**
 * Chip-based list input. Stores value as comma-separated string for admin mappers.
 */
export default function TagInput({
  label,
  hint,
  value = '',
  onChange,
  placeholder = 'Type and press Enter',
  maxTags = 30,
}) {
  const [draft, setDraft] = useState('');
  const inputId = useId();

  const tags = String(value || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const commit = (raw) => {
    const next = String(raw || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (!next.length) return;

    const merged = [...tags];
    next.forEach((tag) => {
      if (merged.length >= maxTags) return;
      if (!merged.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        merged.push(tag);
      }
    });
    onChange(merged.join(', '));
    setDraft('');
  };

  const remove = (index) => {
    onChange(tags.filter((_, i) => i !== index).join(', '));
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit(draft);
    } else if (e.key === 'Backspace' && !draft && tags.length) {
      remove(tags.length - 1);
    }
  };

  return (
    <div>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <div className="rounded-xl border border-gray-200 bg-white px-2.5 py-2 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/15 dark:border-gray-600 dark:bg-gray-900/40">
        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex max-w-full items-center gap-1 rounded-lg bg-slate-100 py-1 pl-2.5 pr-1 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-100"
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                onClick={() => remove(idx)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-600 dark:hover:text-white"
                aria-label={`Remove ${tag}`}
              >
                <FaTimes className="text-[10px]" />
              </button>
            </span>
          ))}
          <input
            id={inputId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={() => draft.trim() && commit(draft)}
            placeholder={tags.length ? '' : placeholder}
            className="min-w-[140px] flex-1 border-0 bg-transparent px-1.5 py-1.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 dark:text-white"
          />
          <button
            type="button"
            onClick={() => commit(draft)}
            disabled={!draft.trim()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-700"
            aria-label="Add tag"
          >
            <FaPlus className="text-[11px]" />
          </button>
        </div>
      </div>
      {hint && <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
    </div>
  );
}
