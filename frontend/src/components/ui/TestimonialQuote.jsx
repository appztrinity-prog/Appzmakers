import { useMemo, useState } from 'react';

const DEFAULT_PREVIEW_CHARS = 220;

/**
 * Professional testimonial body copy — clamps long reviews with an optional expand control.
 */
export default function TestimonialQuote({
  text = '',
  className = '',
  previewChars = DEFAULT_PREVIEW_CHARS,
  clampClass = 'line-clamp-4',
}) {
  const [expanded, setExpanded] = useState(false);
  const review = String(text || '').trim();

  const needsTruncate = useMemo(() => {
    if (!review) return false;
    if (review.length > previewChars) return true;
    // Multi-paragraph / many line breaks also benefit from clamping
    return (review.match(/\n/g) || []).length >= 3;
  }, [review, previewChars]);

  if (!review) return null;

  return (
    <div className={className}>
      <p
        className={`text-pretty leading-relaxed text-slate-600 ${
          !expanded && needsTruncate ? clampClass : ''
        }`}
      >
        &ldquo;{review}&rdquo;
      </p>
      {needsTruncate ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 text-sm font-semibold text-primary-700 transition-colors hover:text-primary-900"
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      ) : null}
    </div>
  );
}
