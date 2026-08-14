import { useState } from 'react';
import toast from 'react-hot-toast';
import { FaUpload, FaTimes } from 'react-icons/fa';
import { adminApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';

/**
 * Multi-image upload — uploads each file locally and stores comma-separated /uploads/ paths.
 */
export default function GalleryUploadField({
  label,
  value = '',
  onChange,
  folder = 'case-studies',
  prefix = 'gallery',
  max = 12,
}) {
  const [uploading, setUploading] = useState(false);

  const images = String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []).slice(0, max - images.length);
    if (!files.length) return;

    setUploading(true);
    const uploaded = [];

    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        if (folder) fd.append('folder', folder);
        if (prefix) fd.append('prefix', prefix);

        const res = await adminApi.uploadMedia(fd);
        const url = res?.data?.url || res?.data?.file_url || res?.url;
        if (url) uploaded.push(url);
      }

      if (uploaded.length) {
        onChange([...images, ...uploaded].join(', '));
        toast.success(`${uploaded.length} image(s) uploaded`);
      }
    } catch {
      toast.error('Failed to upload gallery images');
    } finally {
      setUploading(false);
    }
  };

  const removeAt = (idx) => {
    const next = images.filter((_, i) => i !== idx);
    onChange(next.join(', '));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}
      </label>

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {images.map((src, idx) => (
            <div key={`${src}-${idx}`} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
              <img src={resolveMediaUrl(src)} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center text-[10px]"
                aria-label="Remove image"
              >
                <FaTimes />
              </button>
            </div>
          ))}
        </div>
      )}

      {images.length < max && (
        <label className="flex items-center justify-center gap-2 w-full cursor-pointer rounded-lg border border-dashed border-gray-300 dark:border-gray-600 px-4 py-3 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
          <FaUpload className="shrink-0" />
          {uploading ? 'Uploading…' : `Add gallery images (${images.length}/${max})`}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={uploading}
            onChange={(e) => uploadFiles(e.target.files)}
          />
        </label>
      )}
    </div>
  );
}
