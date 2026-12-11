import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTrash,
  FaImages,
  FaYoutube,
  FaHandHoldingHeart,
  FaLeaf,
  FaGlobe,
  FaGraduationCap,
  FaUsers,
  FaLightbulb,
  FaHandshake,
  FaHeart,
} from 'react-icons/fa';
import { adminApi } from '../api/services';
import { resolveMediaUrl } from '../utils/mediaUrl';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';
import ImageUploadField from './components/ImageUploadField';
import GalleryUploadField from './components/GalleryUploadField';
import DynamicIcon from '../components/ui/DynamicIcon';
import YouTubeEmbed, { getYouTubeVideoId } from '../components/ui/YouTubeEmbed';

const STATUS_STYLES = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-600',
};

const ICON_PRESETS = [
  { name: 'FaHandHoldingHeart', label: 'Care', Icon: FaHandHoldingHeart },
  { name: 'FaLeaf', label: 'Green', Icon: FaLeaf },
  { name: 'FaGraduationCap', label: 'Education', Icon: FaGraduationCap },
  { name: 'FaUsers', label: 'Community', Icon: FaUsers },
  { name: 'FaGlobe', label: 'Global', Icon: FaGlobe },
  { name: 'FaHandshake', label: 'Partnership', Icon: FaHandshake },
  { name: 'FaLightbulb', label: 'Innovation', Icon: FaLightbulb },
  { name: 'FaHeart', label: 'Impact', Icon: FaHeart },
];

const EMPTY_FORM = {
  title: '',
  short_description: '',
  description: '',
  icon: 'FaHandHoldingHeart',
  banner_image: '',
  images_csv: '',
  video_url: '',
  display_order: 0,
  status: 'active',
};

function formatStatus(value) {
  return String(value || 'inactive').replace(/\b\w/g, (c) => c.toUpperCase());
}

function toForm(row) {
  if (!row) return null;
  const imgs = Array.isArray(row.images)
    ? row.images
    : typeof row.images === 'string' && row.images.trim()
      ? row.images.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  return {
    title: row.title || '',
    short_description: row.short_description || row.shortDescription || '',
    description: row.description || '',
    icon: row.icon || 'FaHandHoldingHeart',
    banner_image: row.banner_image || row.bannerImage || '',
    images_csv: imgs.join(', '),
    video_url: row.video_url || row.videoUrl || '',
    display_order: row.display_order ?? row.displayOrder ?? 0,
    status: row.status || 'active',
  };
}

export default function AdminAsr() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [iconMode, setIconMode] = useState('preset'); // 'preset' | 'upload'
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('asr');

  const { data, isLoading } = useQuery({
    queryKey: ['asr', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 12,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['asr'] });
    queryClient.invalidateQueries({ queryKey: ['resources-menu-asr'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editItem ? api.update(editItem.id, payload) : api.create(payload)),
    onSuccess: () => {
      toast.success(editItem ? 'ASR initiative updated' : 'ASR initiative created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save ASR initiative'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('ASR initiative deleted');
      setDeleteId(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete ASR initiative'),
  });

  const toggleStatus = async (row) => {
    const next = row.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patchStatus(row.id, next);
      toast.success(next === 'active' ? 'Visible in Resources → ASR' : 'Hidden from website');
      invalidate();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    }
  };

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setIconMode('preset');
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (row) => {
    const mapped = toForm(row);
    setEditItem(row);
    setForm(mapped);
    setIconMode(/^(https?:\/\/|\/|uploads\/)/i.test(mapped.icon || '') ? 'upload' : 'preset');
    setErrors({});
    setShowForm(true);
  };

  const buildPayload = (overrides = {}) => ({
    ...form,
    ...overrides,
    display_order: Number(form.display_order) || 0,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    setErrors(next);
    if (Object.keys(next).length) return;
    saveMutation.mutate(buildPayload());
  };

  const handleSaveDraft = () => {
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    setErrors(next);
    if (Object.keys(next).length) return;
    saveMutation.mutate(buildPayload({ status: 'inactive' }));
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
            AppZ Social Responsibility (ASR)
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage ASR initiatives shown under Resources → AppZ Social Responsibility (ASR).
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> Add ASR Initiative
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search ASR title or description…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[180px]"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">
          No ASR initiatives yet. Click &ldquo;Add ASR Initiative&rdquo; to publish your first initiative.
        </div>
      ) : (
        <div className="card overflow-hidden dark:border-gray-700 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Initiative
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Banner
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Media
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Order
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Status
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const banner = row.banner_image || row.bannerImage;
                  const shortDesc = row.short_description || row.shortDescription;
                  const galleryCount = Array.isArray(row.images) ? row.images.length : 0;
                  const hasVideo = Boolean(getYouTubeVideoId(row.video_url || row.videoUrl));
                  return (
                    <tr
                      key={row.id}
                      className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 p-1.5">
                            <DynamicIcon
                              name={row.icon || 'FaHandHoldingHeart'}
                              className="h-5 w-5"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-gray-900 dark:text-white truncate max-w-xs">
                              {row.title}
                            </div>
                            {shortDesc && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1 max-w-xs">
                                {shortDesc}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {banner ? (
                          <img
                            src={resolveMediaUrl(banner)}
                            alt=""
                            className="h-10 w-16 rounded-lg object-cover border border-gray-100 dark:border-gray-600"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">No banner</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600 dark:bg-gray-700 dark:text-gray-300">
                            <FaImages className="text-[10px]" /> {galleryCount}
                          </span>
                          {hasVideo && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 font-medium text-red-600 dark:bg-red-900/40 dark:text-red-300">
                              <FaYoutube className="text-xs" /> Video
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        {row.display_order ?? row.displayOrder ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_STYLES[row.status] || STATUS_STYLES.inactive
                          }`}
                        >
                          {formatStatus(row.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleStatus(row)}
                          className="px-2 text-xs font-semibold text-primary-700 underline dark:text-primary-400"
                        >
                          {row.status === 'active' ? 'Hide' : 'Show'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="rounded p-2 text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-900/30"
                          title="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(row.id)}
                          className="rounded p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            disabled={!pagination.hasPrev}
            onClick={() => setPage(page - 1)}
            className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-sm text-gray-500">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            disabled={!pagination.hasNext}
            onClick={() => setPage(page + 1)}
            className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditItem(null);
        }}
        title={editItem ? 'Edit ASR Initiative' : 'Add ASR Initiative'}
        subtitle="Active entries appear under Resources → AppZ Social Responsibility (ASR)."
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder="e.g. Digital Literacy Program for Rural Schools"
              autoFocus
            />
            {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Short Description
            </label>
            <textarea
              className="input-field"
              rows={2}
              maxLength={500}
              value={form.short_description}
              onChange={(e) => setField('short_description', e.target.value)}
              placeholder="Brief summary shown on the Resources menu and ASR listing cards..."
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              className="input-field"
              rows={6}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Full story, community impact, goals, and outcomes of this ASR initiative..."
            />
          </div>

          {/* Icon picker (preset OR custom image upload) */}
          <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Icon
              </label>
              <div className="inline-flex rounded-lg bg-gray-100 p-0.5 text-xs font-semibold dark:bg-gray-800">
                <button
                  type="button"
                  onClick={() => setIconMode('preset')}
                  className={`rounded-md px-3 py-1 transition ${
                    iconMode === 'preset'
                      ? 'bg-white text-primary-700 shadow-xs dark:bg-gray-700 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  Icon Preset
                </button>
                <button
                  type="button"
                  onClick={() => setIconMode('upload')}
                  className={`rounded-md px-3 py-1 transition ${
                    iconMode === 'upload'
                      ? 'bg-white text-primary-700 shadow-xs dark:bg-gray-700 dark:text-white'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  Upload Custom Icon
                </button>
              </div>
            </div>

            {iconMode === 'preset' ? (
              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                  {ICON_PRESETS.map(({ name, label, Icon }) => {
                    const active = form.icon === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setField('icon', name)}
                        className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-xs font-medium transition ${
                          active
                            ? 'border-primary-500 bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300'
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800'
                        }`}
                      >
                        <Icon className="text-base" />
                        <span className="text-[10px]">{label}</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  className="input-field text-xs"
                  value={form.icon}
                  onChange={(e) => setField('icon', e.target.value)}
                  placeholder="Or enter react-icons name (e.g. FaHandHoldingHeart)"
                />
              </div>
            ) : (
              <ImageUploadField
                label="Upload Icon Image"
                value={/^(https?:\/\/|\/|uploads\/)/i.test(form.icon || '') ? form.icon : ''}
                onChange={(v) => setField('icon', v)}
                folder="asr"
              />
            )}
          </div>

          <ImageUploadField
            label="Banner Image"
            value={form.banner_image}
            onChange={(v) => setField('banner_image', v)}
            folder="asr"
          />

          <GalleryUploadField
            label="Images (Gallery)"
            value={form.images_csv}
            onChange={(v) => setField('images_csv', v)}
            folder="asr"
            prefix="asr-gallery"
            max={12}
          />

          <div>
            <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <FaYoutube className="text-red-500" />
              YouTube Video Link
            </label>
            <input
              type="url"
              className="input-field"
              value={form.video_url}
              onChange={(e) => setField('video_url', e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
            />
            {getYouTubeVideoId(form.video_url) && (
              <div className="mt-3 max-w-md">
                <YouTubeEmbed url={form.video_url} title={form.title || 'ASR Video Preview'} />
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Display order
              </label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.display_order}
                onChange={(e) => setField('display_order', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Status
              </label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
              >
                <option value="active">Active — visible on website</option>
                <option value="inactive">Inactive — hidden</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saveMutation.isPending}
              className="btn-outline flex-1"
            >
              {saveMutation.isPending ? 'Saving…' : 'Save draft'}
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-primary flex-1">
              {saveMutation.isPending
                ? 'Saving…'
                : editItem
                  ? 'Update ASR Initiative'
                  : 'Create ASR Initiative'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete ASR initiative?"
        message="This will remove the initiative from Resources → AppZ Social Responsibility (ASR)."
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
