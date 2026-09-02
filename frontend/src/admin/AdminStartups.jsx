import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaPlus, FaSearch, FaStar, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import { resolveMediaUrl } from '../utils/mediaUrl';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';
import ImageUploadField from './components/ImageUploadField';

const STATUS_STYLES = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-600',
};

const STAGE_OPTIONS = [
  { value: 'idea', label: 'Idea' },
  { value: 'prototyping', label: 'Prototyping' },
  { value: 'development', label: 'In Development' },
  { value: 'beta', label: 'Beta' },
  { value: 'launched', label: 'Launched' },
];

const EMPTY_FORM = {
  title: '',
  slug: '',
  tagline: '',
  description: '',
  image: '',
  category: '',
  stage: 'idea',
  technology: '',
  project_url: '',
  demo_url: '',
  is_featured: false,
  display_order: 0,
  status: 'active',
};

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function stageLabel(stage) {
  return STAGE_OPTIONS.find((o) => o.value === stage)?.label || stage || '—';
}

function toForm(row) {
  if (!row) return null;
  return {
    title: row.title || '',
    slug: row.slug || '',
    tagline: row.tagline || '',
    description: row.description || '',
    image: row.image || '',
    category: row.category || '',
    stage: row.stage || 'idea',
    technology: row.technology || '',
    project_url: row.project_url || row.projectUrl || '',
    demo_url: row.demo_url || row.demoUrl || '',
    is_featured: !!(row.is_featured ?? row.isFeatured),
    display_order: row.display_order ?? row.displayOrder ?? 0,
    status: row.status || 'active',
  };
}

export default function AdminStartups() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('startups');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ['startups', page, search, statusFilter, stageFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 12,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(stageFilter ? { stage: stageFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['startups'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editItem ? api.update(editItem.id, payload) : api.create(payload)),
    onSuccess: () => {
      toast.success(editItem ? 'Startup updated' : 'Startup created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save startup project'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Startup deleted');
      setDeleteId(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete startup'),
  });

  const toggleStatus = async (row) => {
    const next = row.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patchStatus(row.id, next);
      toast.success(next === 'active' ? 'Visible on Start Up page' : 'Hidden from Start Up page');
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
    setSlugTouched(false);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (row) => {
    setEditItem(row);
    setForm(toForm(row));
    setSlugTouched(true);
    setErrors({});
    setShowForm(true);
  };

  const validate = () => {
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    saveMutation.mutate({
      ...form,
      slug: form.slug || slugify(form.title),
      is_featured: !!form.is_featured,
      display_order: Number(form.display_order) || 0,
    });
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">Start Up</h1>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
            Manage new ideas and in-progress projects shown on the Start Up page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary flex cursor-pointer items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> Add Project
        </button>
      </div>

      <div className="mb-4 flex flex-col flex-wrap gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-xs sm:min-w-[200px]">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search title, category, tech…"
            className="input-field !pl-9"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <select
          className="input-field w-full sm:max-w-[180px] sm:w-auto"
          value={stageFilter}
          onChange={(e) => {
            setStageFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Stages</option>
          {STAGE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          className="input-field w-full sm:max-w-[180px] sm:w-auto"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">
          No startup projects yet. Add the first idea to show on the Start Up page.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((row) => (
            <div key={row.id} className="card overflow-hidden dark:border-gray-700 dark:bg-gray-800">
              <div className="aspect-[16/10] bg-slate-100 dark:bg-gray-900">
                {row.image ? (
                  <img src={resolveMediaUrl(row.image)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-gray-400">No image</div>
                )}
              </div>
              <div className="p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-700">
                    {stageLabel(row.stage)}
                  </span>
                  {row.is_featured ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                      <FaStar className="text-[10px]" /> Featured
                    </span>
                  ) : null}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${
                      STATUS_STYLES[row.status] || STATUS_STYLES.inactive
                    }`}
                  >
                    {row.status || 'inactive'}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{row.title}</h3>
                {row.tagline ? (
                  <p className="mt-1 line-clamp-2 text-sm text-gray-500">{row.tagline}</p>
                ) : null}
                <div className="mt-4 flex gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => toggleStatus(row)}
                    className="cursor-pointer text-xs text-primary-600 underline"
                  >
                    {row.status === 'active' ? 'Hide' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(row)}
                    className="ml-auto cursor-pointer rounded p-2 text-primary-600 hover:bg-primary-50"
                  >
                    <FaEdit />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(row.id)}
                    className="cursor-pointer rounded p-2 text-red-500 hover:bg-red-50"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 ? (
        <div className="mt-6 flex justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-outline !py-2 !px-4 text-sm disabled:opacity-40"
          >
            Previous
          </button>
          <span className="flex items-center px-3 text-sm text-gray-500">
            Page {page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-outline !py-2 !px-4 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      ) : null}

      <Modal
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditItem(null);
        }}
        size="lg"
        title={editItem ? 'Edit startup project' : 'Add startup project'}
        subtitle="Shown on the public Start Up page."
      >
        <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Title *</label>
            <input
              className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  title,
                  ...(!slugTouched ? { slug: slugify(title) } : {}),
                }));
                if (errors.title) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.title;
                    return next;
                  });
                }
              }}
            />
            {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">URL slug</label>
            <input
              className="input-field"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                setField('slug', slugify(e.target.value));
              }}
              placeholder="smartinvoice-ai"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Tagline</label>
            <input
              className="input-field"
              value={form.tagline}
              onChange={(e) => setField('tagline', e.target.value)}
              placeholder="Short one-line summary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Description</label>
            <textarea
              className="input-field resize-y"
              rows={4}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
            />
          </div>

          <ImageUploadField
            label="Cover image"
            value={form.image}
            onChange={(v) => setField('image', v)}
            folder="startups"
            prefix="startup"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Category</label>
              <input
                className="input-field"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                placeholder="FinTech, HealthTech…"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Stage</label>
              <select
                className="input-field"
                value={form.stage}
                onChange={(e) => setField('stage', e.target.value)}
              >
                {STAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Technology stack</label>
            <input
              className="input-field"
              value={form.technology}
              onChange={(e) => setField('technology', e.target.value)}
              placeholder="React, Node.js, PostgreSQL"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Project URL</label>
              <input
                className="input-field"
                value={form.project_url}
                onChange={(e) => setField('project_url', e.target.value)}
                placeholder="https://"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Demo URL</label>
              <input
                className="input-field"
                value={form.demo_url}
                onChange={(e) => setField('demo_url', e.target.value)}
                placeholder="https://"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Display order</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.display_order}
                onChange={(e) => setField('display_order', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Status</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!form.is_featured}
                  onChange={(e) => setField('is_featured', e.target.checked)}
                />
                Featured on hero
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4 dark:border-gray-700">
            <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving…' : editItem ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete startup project?"
        message="This cannot be undone."
        onConfirm={() => deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
