import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaPlus, FaSearch, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';

const STATUS_STYLES = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-gray-100 text-gray-600',
  archived: 'bg-amber-100 text-amber-800',
};

const EMPTY_FORM = {
  title: '',
  slug: '',
  content: '',
  display_order: 0,
  status: 'published',
};

function formatStatus(value) {
  return String(value || 'draft').replace(/\b\w/g, (c) => c.toUpperCase());
}

function toForm(row) {
  if (!row) return null;
  return {
    title: row.title || '',
    slug: row.slug || '',
    content: row.content || '',
    display_order: row.display_order ?? row.displayOrder ?? 0,
    status: row.status || 'published',
  };
}

export default function AdminLegalPages() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('legal-pages');

  const { data, isLoading } = useQuery({
    queryKey: ['legal-pages', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 12,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['legal-pages'] });
    queryClient.invalidateQueries({ queryKey: ['legal-page'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editItem ? api.update(editItem.id, payload) : api.create(payload)),
    onSuccess: () => {
      toast.success(editItem ? 'Legal page updated' : 'Legal page created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save legal page'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Legal page deleted');
      setDeleteId(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete legal page'),
  });

  const toggleStatus = async (row) => {
    const next = row.status === 'published' ? 'draft' : 'published';
    try {
      await api.patchStatus(row.id, next);
      toast.success(next === 'published' ? 'Published — live on the website' : 'Moved to draft');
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
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (row) => {
    setEditItem(row);
    setForm(toForm(row));
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    if (!String(form.content || '').trim()) next.content = 'Content is required';
    setErrors(next);
    if (Object.keys(next).length) return;
    saveMutation.mutate({
      ...form,
      display_order: Number(form.display_order) || 0,
    });
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">Legal Pages</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Privacy Policy, Terms &amp; Conditions, and other legal content shown in the website footer.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> Add page
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search title or slug…"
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
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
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
          No legal pages yet. Add Privacy Policy or Terms &amp; Conditions to show in the footer.
        </div>
      ) : (
        <div className="card overflow-hidden dark:border-gray-700 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Title</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Slug</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{row.title}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">/{row.slug}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStatus(row)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.draft}`}
                      >
                        {formatStatus(row.status)}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                          aria-label="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(row.id)}
                          className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                          aria-label="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination?.totalPages > 1 && (
            <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-4 py-3 dark:border-gray-700">
              <button
                type="button"
                className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <span className="text-sm text-gray-500">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditItem(null);
        }}
        title={editItem ? 'Edit legal page' : 'New legal page'}
        subtitle="Published pages appear in the website footer."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder="e.g. Privacy Policy"
              autoFocus
            />
            {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              URL slug
            </label>
            <input
              className="input-field"
              value={form.slug}
              onChange={(e) => setField('slug', e.target.value)}
              placeholder="privacy-policy (auto from title if empty)"
            />
            <p className="mt-1 text-xs text-gray-400">Public URL: /legal/{form.slug || 'your-slug'}</p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Content <span className="text-rose-500">*</span>
            </label>
            <textarea
              className={`input-field min-h-[220px] ${errors.content ? '!border-rose-400' : ''}`}
              rows={12}
              value={form.content}
              onChange={(e) => setField('content', e.target.value)}
              placeholder="Write the full legal page content…"
            />
            {errors.content && <p className="mt-1 text-xs text-rose-500">{errors.content}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Display order</label>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.display_order}
                onChange={(e) => setField('display_order', e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              className="btn-outline flex-1"
              onClick={() => {
                setShowForm(false);
                setEditItem(null);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving…' : editItem ? 'Save changes' : 'Create page'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete legal page?"
        message="This page will be removed from the website footer."
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
