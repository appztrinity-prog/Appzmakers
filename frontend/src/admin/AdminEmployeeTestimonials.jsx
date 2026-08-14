import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaEye, FaPlus, FaSearch, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import { resolveMediaUrl } from '../utils/mediaUrl';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';
import EmployeeTestimonialFormModal from './components/EmployeeTestimonialFormModal';

const STATUS_STYLES = {
  published: 'bg-green-100 text-green-700',
  pending: 'bg-gray-100 text-gray-600',
  archived: 'bg-amber-100 text-amber-800',
};

function formatStatus(value) {
  return String(value || 'pending').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function toForm(row) {
  if (!row) return null;
  return {
    name: row.name || row.clientName || '',
    position: row.position || row.designation || '',
    experience: row.experience || '',
    photo: row.photo || row.clientPhoto || '',
    review: row.review || row.testimonial || '',
    status: row.status || 'published',
  };
}

export default function AdminEmployeeTestimonials() {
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
    queryKey: ['employee-testimonials', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        testimonialType: 'employee',
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['employee-testimonials'] });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editItem ? api.update(editItem.id, payload) : api.create(payload),
    onSuccess: () => {
      toast.success(editItem ? 'Employee testimonial updated' : 'Employee testimonial created');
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
      toast.success('Employee testimonial deleted');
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
      toast.success(next === 'published' ? 'Published on careers page' : 'Unpublished');
      invalidate();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    }
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
            Employee Testimonials
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Team stories shown in the Employee Testimonials carousel on the careers page.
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
            placeholder="Search name, role, story…"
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
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">
          No employee testimonials yet
        </div>
      ) : (
        <div className="card hidden overflow-hidden dark:border-gray-700 dark:bg-gray-800 md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Employee</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Experience</th>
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
                          <div className="font-semibold text-gray-900 dark:text-white">{row.name}</div>
                          <div className="truncate text-xs text-gray-400">{row.position || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{row.experience || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.pending}`}>
                        {formatStatus(row.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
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
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40">Prev</button>
          <span className="text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40">Next</button>
        </div>
      )}

      <EmployeeTestimonialFormModal
        open={showForm}
        onClose={() => { setShowForm(false); setEditItem(null); }}
        editItem={editItem}
        initialForm={toForm(editItem)}
        onSubmit={(payload) => saveMutation.mutate(payload)}
        isPending={saveMutation.isPending}
      />

      <Modal open={!!viewItem} onClose={() => setViewItem(null)} title={viewItem?.name || 'Employee testimonial'} size="md">
        {viewItem && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {viewItem.photo ? (
                <img src={resolveMediaUrl(viewItem.photo)} alt="" className="h-16 w-16 rounded-full object-cover" />
              ) : null}
              <div>
                <div className="font-bold text-gray-900 dark:text-white">{viewItem.name}</div>
                <div className="text-sm text-gray-500">{viewItem.position}</div>
                {viewItem.experience && <div className="text-sm text-gray-400">{viewItem.experience}</div>}
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">{viewItem.review}</p>
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[viewItem.status] || STATUS_STYLES.pending}`}>
              {formatStatus(viewItem.status)}
            </span>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete employee testimonial?"
        message="This will remove the story from the careers page."
        onConfirm={() => deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
