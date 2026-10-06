import { splitParagraphs, normalizeShortDescription } from '../../utils/textFormat';

/**
 * Renders description / body copy with consistent paragraph spacing & alignment.
 * Use `variant="short"` for card summaries (single block, cleaned).
 */
export default function FormattedText({
  children,
  text,
  variant = 'body',
  className = '',
  as: Component = 'div',
}) {
  const raw = text ?? children ?? '';

  if (variant === 'short') {
    const value = normalizeShortDescription(raw);
    if (!value) return null;
    return (
      <Component className={`leading-relaxed text-pretty text-left ${className}`.trim()}>
        {value}
      </Component>
    );
  }

  const paragraphs = splitParagraphs(raw);
  if (!paragraphs.length) return null;

  return (
    <Component className={`formatted-body ${className}`.trim()}>
      {paragraphs.map((paragraph, index) => (
        <p key={`${index}-${paragraph.slice(0, 32)}`}>{paragraph}</p>
      ))}
    </Component>
  );
}
