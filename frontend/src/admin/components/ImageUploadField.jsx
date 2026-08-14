import { useState } from 'react';
import toast from 'react-hot-toast';
import { FaUpload } from 'react-icons/fa';
import { adminApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';

/**
 * Local file upload field — uploads to backend and stores the returned /uploads/... path.
 */
export default function ImageUploadField({
  label,
  value,
  onChange,
  folder = 'images',
  prefix,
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

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}
      </label>
      <div className="flex gap-3 items-start">
        <div className="flex-1">
          <label className="flex items-center justify-center gap-2 w-full cursor-pointer rounded-lg border border-dashed border-gray-300 dark:border-gray-600 px-4 py-3 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
            <FaUpload className="shrink-0" />
            {uploading ? 'Uploading…' : 'Choose image from device'}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={handleFile}
            />
          </label>
          {value && (
            <p className="mt-1.5 text-xs text-gray-400 truncate" title={value}>
              {value}
            </p>
          )}
        </div>
        <div className="w-16 h-16 rounded-lg border border-gray-200 dark:border-gray-600 overflow-hidden bg-gray-50 dark:bg-gray-700 flex items-center justify-center shrink-0">
          {previewSrc ? (
            <img src={previewSrc} alt="preview" className="w-full h-full object-cover" />
          ) : (
            <span className="text-gray-300 text-xs text-center px-1">No image</span>
          )}
        </div>
      </div>
    </div>
  );
}
