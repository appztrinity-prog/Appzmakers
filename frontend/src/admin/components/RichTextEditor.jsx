import { useMemo, useRef } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const DEFAULT_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ indent: '-1' }, { indent: '+1' }],
    ['link'],
    [{ align: [] }],
    ['blockquote', 'code-block'],
    ['clean'],
  ],
};

const DEFAULT_FORMATS = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'list',
  'indent',
  'link',
  'align',
  'blockquote',
  'code-block',
];

/**
 * Shared rich-text editor for admin content fields.
 * Only propagates user edits so Quill init/API updates don't wipe loaded content.
 */
export default function RichTextEditor({
  id,
  value = '',
  onChange,
  placeholder = 'Write your content…',
  className = '',
  error = false,
}) {
  const modules = useMemo(() => DEFAULT_MODULES, []);
  const lastUserValue = useRef(value || '');

  return (
    <div
      id={id}
      className={`rich-text-editor rounded-xl border bg-white dark:bg-gray-900 ${
        error
          ? 'border-rose-400'
          : 'border-gray-200 dark:border-gray-600'
      } ${className}`}
    >
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={(html, _delta, source) => {
          // Ignore programmatic/API updates from Quill mount & setContents
          if (source !== 'user') return;
          if (html === lastUserValue.current) return;
          lastUserValue.current = html;
          onChange?.(html);
        }}
        modules={modules}
        formats={DEFAULT_FORMATS}
        placeholder={placeholder}
      />
      <style>{`
        .rich-text-editor .ql-toolbar {
          border: none;
          border-bottom: 1px solid #e5e7eb;
          border-radius: 0.75rem 0.75rem 0 0;
          background: #f8fafc;
        }
        .dark .rich-text-editor .ql-toolbar {
          border-bottom-color: #4b5563;
          background: #111827;
        }
        .rich-text-editor .ql-container {
          border: none;
          font-size: 0.95rem;
          min-height: 220px;
        }
        .rich-text-editor .ql-editor {
          min-height: 220px;
          line-height: 1.65;
        }
        .rich-text-editor .ql-editor.ql-blank::before {
          font-style: normal;
          color: #94a3b8;
        }
        .dark .rich-text-editor .ql-editor {
          color: #e5e7eb;
        }
        .dark .rich-text-editor .ql-stroke {
          stroke: #9ca3af;
        }
        .dark .rich-text-editor .ql-fill {
          fill: #9ca3af;
        }
        .dark .rich-text-editor .ql-picker {
          color: #d1d5db;
        }
      `}</style>
    </div>
  );
}

/** Strip HTML for length checks / plain-text fallbacks */
export function plainTextFromHtml(html = '') {
  return String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
