import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaPlus, FaSearch, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import { resolveMediaUrl } from '../utils/mediaUrl';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';
import ImageUploadField from './components/ImageUploadField';

const STATUS_STYLES = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-600',
};

const EMPTY_FORM = {
  name: '',
  category: '',
  logo: '',
  website: '',
  description: '',
  display_order: 0,
  status: 'active',
};

function formatStatus(value) {
  return String(value || 'inactive').replace(/\b\w/g, (c) => c.toUpperCase());
}

function toForm(row) {
  if (!row) return null;
  return {
    name: row.name || '',
    category: row.category || '',
    logo: row.logo || '',
    website: row.website || '',
    description: row.description || '',
    display_order: row.display_order ?? row.displayOrder ?? 0,
    status: row.status || 'active',
  };
}

export default function AdminPartners() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('partners');

  const { data, isLoading } = useQuery({
    queryKey: ['partners', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 12,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['partners'] });
    queryClient.invalidateQueries({ queryKey: ['about'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) => (editItem ? api.update(editItem.id, payload) : api.create(payload)),
    onSuccess: () => {
      toast.success(editItem ? 'Partner updated' : 'Partner created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || 'Failed to save partner');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Partner deleted');
      setDeleteId(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete partner'),
  });

  const toggleStatus = async (row) => {
    const next = row.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patchStatus(row.id, next);
      toast.success(next === 'active' ? 'Visible on About page' : 'Hidden from About page');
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
    if (!String(form.name || '').trim()) next.name = 'Name is required';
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
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">Partners</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Partners shown on About Us. Active records appear publicly.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm">
          <FaPlus /> Add partner
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search name or category…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="input-field w-full sm:w-auto sm:max-w-[180px]" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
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
          No partners yet. Add the first partner to show on About Us.
        </div>
      ) : (
        <div className="card overflow-hidden dark:border-gray-700 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Partner</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Category</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {row.logo ? (
                          <img src={resolveMediaUrl(row.logo)} alt="" className="h-10 w-16 rounded-lg bg-white object-contain p-1" />
                        ) : (
                          <div className="h-10 w-16 rounded-lg bg-primary-50" />
                        )}
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white">{row.name}</div>
                          {row.website && <div className="text-xs text-gray-400">{row.website}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{row.category || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.inactive}`}>
                        {formatStatus(row.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button type="button" onClick={() => toggleStatus(row)} className="px-2 text-xs font-semibold text-primary-700 underline">
                        {row.status === 'active' ? 'Hide' : 'Show'}
                      </button>
                      <button type="button" onClick={() => openEdit(row)} className="rounded p-2 text-primary-600 hover:bg-primary-50" title="Edit"><FaEdit /></button>
                      <button type="button" onClick={() => setDeleteId(row.id)} className="rounded p-2 text-red-500 hover:bg-red-50" title="Delete"><FaTrash /></button>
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

      <Modal
        open={showForm}
        onClose={() => { setShowForm(false); setEditItem(null); }}
        title={editItem ? 'Edit partner' : 'Add partner'}
        subtitle="Active partners appear on the About Us Partners page."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Name <span className="text-rose-500">*</span></label>
              <input className={`input-field ${errors.name ? '!border-rose-400' : ''}`} value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="Amazon Web Services" autoFocus />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
              <input className="input-field" value={form.category} onChange={(e) => setField('category', e.target.value)} placeholder="Cloud Partner" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Website</label>
            <input className="input-field" value={form.website} onChange={(e) => setField('website', e.target.value)} placeholder="https://example.com" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
            <textarea className="input-field" rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Optional note about this partnership." />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Display order</label>
              <input type="number" min="0" className="input-field" value={form.display_order} onChange={(e) => setField('display_order', e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                <option value="active">Active — visible on website</option>
                <option value="inactive">Inactive — hidden</option>
              </select>
            </div>
          </div>
          <ImageUploadField label="Logo" value={form.logo} onChange={(v) => setField('logo', v)} folder="partners" />
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button type="button" onClick={() => { setShowForm(false); setEditItem(null); }} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-primary flex-1">
              {saveMutation.isPending ? 'Saving…' : editItem ? 'Update partner' : 'Create partner'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete partner?"
        message="This will remove the partner from the About Us page."
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
