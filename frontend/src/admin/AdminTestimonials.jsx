import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaEye, FaPlus, FaSearch, FaStar, FaRegStar, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import { resolveMediaUrl } from '../utils/mediaUrl';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';
import TestimonialFormModal from './components/TestimonialFormModal';

const STATUS_STYLES = {
  published: 'bg-green-100 text-green-700',
  approved: 'bg-blue-100 text-blue-700',
  pending: 'bg-gray-100 text-gray-600',
  rejected: 'bg-red-100 text-red-700',
  archived: 'bg-amber-100 text-amber-800',
};

function formatStatus(value) {
  return String(value || 'pending').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function Stars({ count }) {
  const n = Math.min(5, Math.max(0, Number(count) || 0));
  return (
    <span className="inline-flex gap-0.5 text-amber-400">
      {Array.from({ length: n }).map((_, i) => (
        <FaStar key={i} className="text-xs" />
      ))}
    </span>
  );
}

function toForm(row) {
  if (!row) return null;
  return {
    name: row.name || row.clientName || '',
    company: row.company || row.companyName || '',
    position: row.position || row.designation || '',
    photo: row.photo || row.clientPhoto || '',
    company_logo: row.company_logo || row.companyLogo || '',
    rating: row.rating || 5,
    review: row.review || row.testimonial || '',
    country: row.country || '',
    project_name: row.project_name || row.projectName || '',
    is_featured: !!(row.is_featured ?? row.isFeatured),
    status: row.status || 'published',
  };
}

export default function AdminTestimonials() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('testimonials');

  const { data, isLoading } = useQuery({
    queryKey: ['testimonials', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        testimonialType: 'client',
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['testimonials'] });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editItem ? api.update(editItem.id, payload) : api.create(payload),
    onSuccess: () => {
      toast.success(editItem ? 'Testimonial updated' : 'Testimonial created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save testimonial'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Testimonial deleted');
      setDeleteId(null);
      if (viewItem?.id === deleteId) setViewItem(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete testimonial'),
  });

  const toggleStatus = async (row) => {
    const next = row.status === 'published' ? 'pending' : 'published';
    try {
      await api.patchStatus(row.id, next);
      toast.success(next === 'published' ? 'Published — live on the website' : 'Unpublished');
      invalidate();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    }
  };

  const toggleFeatured = async (row) => {
    try {
      await adminApi.patchFeatured('testimonials', row.id, !(row.is_featured ?? row.isFeatured));
      toast.success('Featured updated');
      invalidate();
    } catch {
      toast.error('Failed to update featured');
    }
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">Testimonials</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Client reviews shown on the homepage, About page, and service pages. Only published items are public.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setEditItem(null); setShowForm(true); }}
          className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> New testimonial
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search name, company, review…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[200px]"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="published">Published</option>
          <option value="rejected">Rejected</option>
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
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No testimonials found</div>
      ) : (
        <>
          <div className="card hidden overflow-hidden dark:border-gray-700 dark:bg-gray-800 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Client</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Company</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Rating</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {row.photo ? (
                            <img src={resolveMediaUrl(row.photo)} alt="" className="h-10 w-10 rounded-full object-cover" />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-xs font-bold text-primary-700">
                              {(row.name || '?').charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                              <span className="truncate">{row.name}</span>
                              {(row.is_featured || row.isFeatured) && <FaStar className="shrink-0 text-amber-400" />}
                            </div>
                            <div className="truncate text-xs text-gray-400">{row.position || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{row.company || '—'}</td>
                      <td className="px-4 py-3"><Stars count={row.rating} /></td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.pending}`}>
                          {formatStatus(row.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button type="button" onClick={() => toggleFeatured(row)} className="p-2 text-gray-400 hover:text-amber-500" title="Featured">
                          {row.is_featured || row.isFeatured ? <FaStar className="text-amber-400" /> : <FaRegStar />}
                        </button>
                        <button type="button" onClick={() => setViewItem(row)} className="p-2 text-gray-500 hover:text-primary-700" title="View"><FaEye /></button>
                        <button type="button" onClick={() => toggleStatus(row)} className="px-2 text-xs font-semibold text-primary-700 underline">
                          {row.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => { setEditItem(row); setShowForm(true); }} className="p-2 text-primary-600 hover:bg-primary-50 rounded" title="Edit"><FaEdit /></button>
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
                <div className="flex items-start gap-3">
                  {row.photo ? (
                    <img src={resolveMediaUrl(row.photo)} alt="" className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 font-bold text-primary-700">
                      {(row.name || '?').charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-gray-900 dark:text-white">{row.name}</div>
                    <div className="text-xs text-gray-400">{row.company}</div>
                    <Stars count={row.rating} />
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 text-sm text-gray-600 dark:text-gray-300">{row.review}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.pending}`}>
                    {formatStatus(row.status)}
                  </span>
                  <button type="button" onClick={() => setViewItem(row)} className="text-xs font-semibold text-primary-700">View</button>
                  <button type="button" onClick={() => { setEditItem(row); setShowForm(true); }} className="text-xs font-semibold text-primary-700">Edit</button>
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

      <TestimonialFormModal
        open={showForm}
        onClose={() => { setShowForm(false); setEditItem(null); }}
        editItem={editItem}
        initialForm={toForm(editItem)}
        onSubmit={(payload) => saveMutation.mutate(payload)}
        isPending={saveMutation.isPending}
      />

      <Modal open={!!viewItem} onClose={() => setViewItem(null)} title={viewItem?.name || 'Testimonial'} size="md">
        {viewItem && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {viewItem.photo ? (
                <img src={resolveMediaUrl(viewItem.photo)} alt="" className="h-14 w-14 rounded-full object-cover" />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-lg font-bold text-primary-700">
                  {(viewItem.name || '?').charAt(0)}
                </div>
              )}
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">{viewItem.name}</div>
                <div className="text-sm text-gray-500">
                  {[viewItem.position, viewItem.company].filter(Boolean).join(' · ')}
                </div>
                <Stars count={viewItem.rating} />
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-200">“{viewItem.review}”</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-0.5 font-semibold ${STATUS_STYLES[viewItem.status] || STATUS_STYLES.pending}`}>
                {formatStatus(viewItem.status)}
              </span>
              {viewItem.project_name && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600">{viewItem.project_name}</span>
              )}
            </div>
            <div className="flex gap-2 border-t border-gray-100 pt-4 dark:border-gray-700">
              <button type="button" className="btn-outline flex-1" onClick={() => setViewItem(null)}>Close</button>
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={() => { setEditItem(viewItem); setViewItem(null); setShowForm(true); }}
              >
                Edit
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete this testimonial?"
        message="This removes the review from the admin and public website."
      />
    </div>
  );
}
