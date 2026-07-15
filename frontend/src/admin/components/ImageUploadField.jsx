import { useState } from 'react';
import { FaUpload, FaLink } from 'react-icons/fa';

/**
 * Image upload UI with preview.
 * For the mock frontend it creates a local object URL and returns it via
 * onChange. With a real backend, swap the local preview for an upload call.
 */
export default function ImageUploadField({ label, value, onChange }) {
  const [mode, setMode] = useState('url');

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) onChange(URL.createObjectURL(file));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <div className="flex gap-1 text-xs">
          <button type="button" onClick={() => setMode('url')} className={`px-2 py-0.5 rounded ${mode === 'url' ? 'bg-primary-100 text-primary-700' : 'text-gray-400'}`}>
            <FaLink className="inline mr-1" />URL
          </button>
          <button type="button" onClick={() => setMode('upload')} className={`px-2 py-0.5 rounded ${mode === 'upload' ? 'bg-primary-100 text-primary-700' : 'text-gray-400'}`}>
            <FaUpload className="inline mr-1" />Upload
          </button>
        </div>
      </div>
      <div className="flex gap-3 items-start">
        <div className="flex-1">
          {mode === 'url' ? (
            <input
              type="text"
              className="input-field"
              placeholder="https://..."
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
            />
          ) : (
            <input type="file" accept="image/*" className="input-field" onChange={handleFile} />
          )}
        </div>
        <div className="w-16 h-16 rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden bg-gray-50 dark:bg-gray-700 flex items-center justify-center shrink-0">
          {value ? (
            <img src={value} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <span className="text-gray-300 text-xs">No image</span>
          )}
        </div>
      </div>
    </div>
  );
}
