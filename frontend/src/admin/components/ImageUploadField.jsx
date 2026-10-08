import { useState } from 'react';
import toast from 'react-hot-toast';
import { FaTrash, FaUpload } from 'react-icons/fa';
import { adminApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';

function displayFileName(value) {
  if (!value) return '';
  try {
    const path = String(value).split('?')[0];
    const parts = path.split('/').filter(Boolean);
    return decodeURIComponent(parts[parts.length - 1] || path);
  } catch {
    return String(value);
  }
}

/**
 * Local file upload field — uploads to backend and stores the returned /uploads/... path.
 */
export default function ImageUploadField({
  label,
  value,
  onChange,
  folder = 'images',
  prefix,
  hint,
}) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type?.startsWith('image/')) {
      toast.error('Please choose an image file (JPG, PNG, WebP, or SVG)');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5MB or smaller');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (folder) fd.append('folder', folder);
      if (prefix) fd.append('prefix', prefix);

      const res = await adminApi.uploadMedia(fd);
      const url = res?.data?.url || res?.data?.file_url || res?.url;
      if (!url) throw new Error('No URL returned');

      onChange(url);
      toast.success('Image uploaded');
    } catch (err) {
      const status = err?.response?.status;
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        err?.message;

      if (!err?.response || err?.code === 'ERR_NETWORK' || err?.message === 'Network Error') {
        toast.error('Upload failed — backend is not reachable. Is the API server running?');
      } else if (status === 401) {
        toast.error('Session expired. Please log in again.');
      } else {
        toast.error(apiMessage || 'Failed to upload image');
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const previewSrc = value ? resolveMediaUrl(value) : '';
  const fileName = displayFileName(value);

  return (
    <div className="min-w-0">
      {label ? (
        <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      ) : null}

      <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50/80 p-3 dark:border-gray-600 dark:bg-gray-900/40 sm:flex-row sm:items-stretch">
        <div className="mx-auto flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-600 dark:bg-gray-800 sm:mx-0">
          {previewSrc ? (
            <img src={previewSrc} alt="" className="h-full w-full object-contain p-1" />
          ) : (
            <span className="px-2 text-center text-[11px] leading-tight text-gray-400">No image</span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
          <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700/60">
            <FaUpload className="shrink-0 text-xs" />
            <span className="truncate">{uploading ? 'Uploading…' : value ? 'Replace image' : 'Choose image'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={handleFile}
            />
          </label>

          {fileName ? (
            <div className="flex min-w-0 items-start gap-2">
              <p className="min-w-0 flex-1 break-all text-xs leading-snug text-gray-500 dark:text-gray-400" title={value}>
                {fileName}
              </p>
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                title="Remove image"
              >
                <FaTrash className="text-[10px]" />
                Remove
              </button>
            </div>
          ) : (
            <p className="text-xs text-gray-400">
              {hint || 'JPG, PNG, WebP, or SVG · max 5MB'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
