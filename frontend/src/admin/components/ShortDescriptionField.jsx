import {
  SHORT_DESCRIPTION_MAX_WORDS,
  countWords,
  normalizeShortDescription,
} from '../../utils/textFormat';

/**
 * Shared short-description textarea with live word count (max 150 words).
 */
export default function ShortDescriptionField({
  id,
  label = 'Short description',
  value = '',
  onChange,
  placeholder = 'Brief summary for cards and listings',
  required = false,
  rows = 3,
  error,
  className = '',
}) {
  const words = countWords(value);
  const overLimit = words > SHORT_DESCRIPTION_MAX_WORDS;

  const handleChange = (e) => {
    const next = e.target.value;
    // Soft-cap while typing if clearly over (paste of long text)
    if (countWords(next) > SHORT_DESCRIPTION_MAX_WORDS + 20) {
      onChange(normalizeShortDescription(next));
      return;
    }
    onChange(next);
  };

  const handleBlur = () => {
    const cleaned = normalizeShortDescription(value);
    if (cleaned !== value) onChange(cleaned);
  };

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300"
      >
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        className={`input-field resize-y ${
          error || overLimit ? '!border-rose-400' : ''
        }`}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
      />
      <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
        <span className="text-gray-400">
          Keep this concise — used on cards and listings.
        </span>
        <span
          className={
            overLimit
              ? 'font-semibold text-rose-500'
              : 'text-gray-400'
          }
        >
          {words}/{SHORT_DESCRIPTION_MAX_WORDS} words
        </span>
      </div>
      {(error || overLimit) && (
        <p className="mt-1 text-xs text-rose-500">
          {error ||
            `Short description must be at most ${SHORT_DESCRIPTION_MAX_WORDS} words.`}
        </p>
      )}
    </div>
  );
}
