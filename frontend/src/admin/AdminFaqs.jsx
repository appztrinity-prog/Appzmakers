import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaPlus, FaSearch, FaStar, FaRegStar, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';

const SECTION_OPTIONS = [
  { value: 'home', label: 'Home page' },
  { value: 'services', label: 'Services page' },
  { value: 'careers', label: 'Careers page' },
  { value: 'contact', label: 'Contact Us page' },
  { value: 'all', label: 'All pages' },
];

const STATUS_STYLES = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-gray-100 text-gray-600',
  archived: 'bg-amber-100 text-amber-800',
};

const EMPTY_FORM = {
  question: '',
  answer: '',
  section: 'home',
  is_featured: false,
  display_order: 0,
  status: 'published',
};

function formatStatus(value) {
  return String(value || 'draft').replace(/\b\w/g, (c) => c.toUpperCase());
}

function sectionLabel(value) {
  return SECTION_OPTIONS.find((o) => o.value === value)?.label || value || '—';
}

function toForm(row) {
  if (!row) return null;
  return {
    question: row.question || '',
    answer: row.answer || '',
    section: row.section || 'home',
    is_featured: !!(row.is_featured ?? row.isFeatured),
    display_order: row.display_order ?? row.displayOrder ?? 0,
    status: row.status || 'published',
  };
}

export default function AdminFaqs() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('faqs');

  const { data, isLoading } = useQuery({
    queryKey: ['faqs', page, search, statusFilter, sectionFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 12,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(sectionFilter ? { section: sectionFilter } : {}),
      }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['faqs'] });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editItem ? api.update(editItem.id, payload) : api.create(payload),
    onSuccess: () => {
      toast.success(editItem ? 'FAQ updated' : 'FAQ created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save FAQ'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('FAQ deleted');
      setDeleteId(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete FAQ'),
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

  const toggleFeatured = async (row) => {
    try {
      await adminApi.patchFeatured('faqs', row.id, !(row.is_featured ?? row.isFeatured));
      toast.success('Featured updated');
      invalidate();
    } catch {
      toast.error('Failed to update featured');
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ ...EMPTY_FORM });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (row) => {
    setEditItem(row);
    setForm(toForm(row));
    setErrors({});
    setShowForm(true);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (String(form.question || '').trim().length < 5) next.question = 'Question must be at least 5 characters';
    if (String(form.answer || '').trim().length < 10) next.answer = 'Answer must be at least 10 characters';
    setErrors(next);
    if (Object.keys(next).length) return;
    saveMutation.mutate({
      ...form,
      is_featured: form.is_featured ? 1 : 0,
      display_order: Number(form.display_order) || 0,
    });
  };

  const handleSaveDraft = () => {
    const next = {};
    if (String(form.question || '').trim().length < 5) next.question = 'Question must be at least 5 characters';
    if (String(form.answer || '').trim().length < 10) next.answer = 'Answer must be at least 10 characters';
    setErrors(next);
    if (Object.keys(next).length) return;
    saveMutation.mutate({
      ...form,
      is_featured: form.is_featured ? 1 : 0,
      display_order: Number(form.display_order) || 0,
      status: 'draft',
    });
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">FAQs</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Published questions appear on Home, Services, Careers, or Contact Us depending on the section you choose.
            Admins and managers can create and update FAQs here.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm">
          <FaPlus /> New FAQ
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search question or answer…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[180px]"
          value={sectionFilter}
          onChange={(e) => { setSectionFilter(e.target.value); setPage(1); }}
        >
          <option value="">All sections</option>
          {SECTION_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[180px]"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No FAQs found</div>
      ) : (
        <>
          <div className="card hidden overflow-hidden dark:border-gray-700 dark:bg-gray-800 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Question</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Section</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40">
                      <td className="px-4 py-3">
                        <div className="flex items-start gap-2">
                          {(row.is_featured || row.isFeatured) && <FaStar className="mt-0.5 shrink-0 text-amber-400" />}
                          <div className="min-w-0">
                            <div className="font-semibold text-gray-900 dark:text-white">{row.question}</div>
                            <div className="mt-0.5 line-clamp-1 text-xs text-gray-400">{row.answer}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{sectionLabel(row.section)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.draft}`}>
                          {formatStatus(row.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button type="button" onClick={() => toggleFeatured(row)} className="p-2 text-gray-400 hover:text-amber-500" title="Show on home featured">
                          {row.is_featured || row.isFeatured ? <FaStar className="text-amber-400" /> : <FaRegStar />}
                        </button>
                        <button type="button" onClick={() => toggleStatus(row)} className="px-2 text-xs font-semibold text-primary-700 underline">
                          {row.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => openEdit(row)} className="p-2 text-primary-600 hover:bg-primary-50 rounded" title="Edit"><FaEdit /></button>
                        <button type="button" onClick={() => setDeleteId(row.id)} className="p-2 text-red-500 hover:bg-red-50 rounded" title="Delete"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {rows.map((row) => (
              <div key={row.id} className="card p-4 dark:border-gray-700 dark:bg-gray-800">
                <div className="font-semibold text-gray-900 dark:text-white">{row.question}</div>
                <div className="mt-1 text-xs text-gray-400">{sectionLabel(row.section)}</div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.draft}`}>
                    {formatStatus(row.status)}
                  </span>
                  <button type="button" onClick={() => openEdit(row)} className="text-xs font-semibold text-primary-700">Edit</button>
                  <button type="button" onClick={() => setDeleteId(row.id)} className="ml-auto text-xs font-semibold text-red-500">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40">Prev</button>
          <span className="text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40">Next</button>
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => { setShowForm(false); setEditItem(null); }}
        title={editItem ? 'Edit FAQ' : 'New FAQ'}
        subtitle="Published FAQs appear on the selected public page."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Question <span className="text-rose-500">*</span>
            </label>
            <input
              className={`input-field ${errors.question ? '!border-rose-400' : ''}`}
              value={form.question}
              onChange={(e) => setField('question', e.target.value)}
              placeholder="e.g. How long does a typical project take?"
              autoFocus
            />
            {errors.question && <p className="mt-1 text-xs text-rose-500">{errors.question}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Answer <span className="text-rose-500">*</span>
            </label>
            <textarea
              className={`input-field ${errors.answer ? '!border-rose-400' : ''}`}
              rows={5}
              value={form.answer}
              onChange={(e) => setField('answer', e.target.value)}
              placeholder="Clear answer shown on the website"
            />
            {errors.answer && <p className="mt-1 text-xs text-rose-500">{errors.answer}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Show on</label>
              <select className="input-field" value={form.section} onChange={(e) => setField('section', e.target.value)}>
                {SECTION_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                <option value="published">Published — visible on website</option>
                <option value="draft">Draft — hidden</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Display order</label>
              <input
                type="number"
                min={0}
                className="input-field"
                value={form.display_order}
                onChange={(e) => setField('display_order', e.target.value)}
              />
            </div>
            <label className="mt-7 flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!!form.is_featured}
                onChange={(e) => setField('is_featured', e.target.checked)}
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Featured on homepage</span>
            </label>
          </div>
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
            <button type="button" className="btn-outline flex-1" onClick={handleSaveDraft} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving…' : 'Save draft'}
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-primary flex-1">
              {saveMutation.isPending ? 'Saving…' : editItem ? 'Update FAQ' : 'Create FAQ'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete this FAQ?"
        message="This removes the question from the admin and public website."
      />
    </div>
  );
}
