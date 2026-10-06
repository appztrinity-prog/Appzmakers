/**
 * Renders admin rich-text (Quill) HTML with public-site formatting restored.
 * Tailwind Preflight resets lists/margins; `.rich-html` CSS brings them back.
 */
export function toRichHtml(content = '') {
  const s = String(content || '').trim();
  if (!s) return '';
  if (/<[a-z][\s\S]*>/i.test(s)) return s;
  return s
    .split(/\n{2,}/)
    .map((block) => `<p>${block.replace(/\n/g, '<br/>')}</p>`)
    .join('');
}

export default function RichHtml({ html, className = '' }) {
  const markup = toRichHtml(html);
  if (!markup) return null;

  return (
    <div
      className={`rich-html ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
