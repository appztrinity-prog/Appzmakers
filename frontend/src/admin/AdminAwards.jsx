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

const TYPE_TABS = [
  { value: '', label: 'All' },
  { value: 'award', label: 'Awards' },
  { value: 'participant', label: 'Participants' },
];

const EMPTY_FORM = {
  title: '',
  type: 'award',
  organization: '',
  year: '',
  image: '',
  description: '',
  display_order: 0,
  status: 'active',
};

function formatStatus(value) {
  return String(value || 'inactive').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatType(value) {
  return value === 'participant' ? 'Participant' : 'Award';
}

function toForm(row) {
  if (!row) return null;
  return {
    title: row.title || '',
    type: row.type === 'participant' ? 'participant' : 'award',
    organization: row.organization || '',
    year: row.year || '',
    image: row.image || '',
    description: row.description || '',
    display_order: row.display_order ?? row.displayOrder ?? 0,
    status: row.status || 'active',
  };
}

export default function AdminAwards() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('awards');

  const { data, isLoading } = useQuery({
    queryKey: ['awards', page, search, statusFilter, typeFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 12,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(typeFilter ? { type: typeFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['awards'] });
    queryClient.invalidateQueries({ queryKey: ['about'] });
  };

  const itemLabel = (type) => (type === 'participant' ? 'Participant' : 'Award');

  const saveMutation = useMutation({
    mutationFn: (payload) => (editItem ? api.update(editItem.id, payload) : api.create(payload)),
    onSuccess: (_res, variables) => {
      const label = itemLabel(variables?.type || form.type);
      toast.success(editItem ? `${label} updated` : `${label} created`);
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Deleted');
      setDeleteId(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete'),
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

  const openCreate = (type = typeFilter === 'participant' ? 'participant' : 'award') => {
    setEditItem(null);
    setForm({ ...EMPTY_FORM, type });
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (row) => {
    setEditItem(row);
    setForm(toForm(row));
    setErrors({});
    setShowForm(true);
  };

  const buildPayload = (overrides = {}) => ({
    ...form,
    ...overrides,
    type: form.type === 'participant' ? 'participant' : 'award',
    display_order: Number(form.display_order) || 0,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    if (!['award', 'participant'].includes(form.type)) next.type = 'Type is required';
    setErrors(next);
    if (Object.keys(next).length) return;
    saveMutation.mutate(buildPayload());
  };

  const handleSaveDraft = () => {
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    if (!['award', 'participant'].includes(form.type)) next.type = 'Type is required';
    setErrors(next);
    if (Object.keys(next).length) return;
    saveMutation.mutate(buildPayload({ status: 'inactive' }));
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;
  const formTypeLabel = itemLabel(form.type);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
            Awards and Participants
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage awards and participant entries shown on About Us → Awards and Participants.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => openCreate('award')}
            className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
          >
            <FaPlus /> Add award
          </button>
          <button
            type="button"
            onClick={() => openCreate('participant')}
            className="btn-outline flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
          >
            <FaPlus /> Add participant
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {TYPE_TABS.map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            onClick={() => {
              setTypeFilter(tab.value);
              setPage(1);
            }}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              typeFilter === tab.value
                ? 'bg-primary-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-gray-800 dark:text-gray-200 dark:ring-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search title or organization…"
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
          {typeFilter === 'participant'
            ? 'No participants yet. Add the first participant entry.'
            : typeFilter === 'award'
              ? 'No awards yet. Add the first award.'
              : 'No awards or participants yet.'}
        </div>
      ) : (
        <div className="card overflow-hidden dark:border-gray-700 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Organization
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                    Year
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
                {rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {row.image ? (
                          <img
                            src={resolveMediaUrl(row.image)}
                            alt=""
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-lg bg-primary-50" />
                        )}
                        <div className="font-semibold text-gray-900 dark:text-white">{row.title}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          row.type === 'participant'
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {formatType(row.type)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                      {row.organization || '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{row.year || '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.inactive}`}
                      >
                        {formatStatus(row.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(row)}
                        className="px-2 text-xs font-semibold text-primary-700 underline"
                      >
                        {row.status === 'active' ? 'Hide' : 'Show'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="rounded p-2 text-primary-600 hover:bg-primary-50"
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(row.id)}
                        className="rounded p-2 text-red-500 hover:bg-red-50"
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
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
        title={editItem ? `Edit ${formTypeLabel.toLowerCase()}` : `Add ${formTypeLabel.toLowerCase()}`}
        subtitle="Active records appear on About Us → Awards and Participants. Detail pages show the full description."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Type <span className="text-rose-500">*</span>
            </label>
            <select
              className={`input-field ${errors.type ? '!border-rose-400' : ''}`}
              value={form.type}
              onChange={(e) => setField('type', e.target.value)}
            >
              <option value="award">Award</option>
              <option value="participant">Participant</option>
            </select>
            {errors.type && <p className="mt-1 text-xs text-rose-500">{errors.type}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              placeholder={
                form.type === 'participant'
                  ? 'e.g. GITEX Global'
                  : 'Best Digital Transformation Partner'
              }
              autoFocus
            />
            {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Organization / Event
              </label>
              <input
                className="input-field"
                value={form.organization}
                onChange={(e) => setField('organization', e.target.value)}
                placeholder={
                  form.type === 'participant' ? 'Dubai World Trade Centre' : 'TechWorld Awards'
                }
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Year
              </label>
              <input
                className="input-field"
                value={form.year}
                onChange={(e) => setField('year', e.target.value)}
                placeholder="2025"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              className="input-field"
              rows={5}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Full details shown on the detail page. The listing shows title, organization, and year only."
            />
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
          <ImageUploadField
            label="Badge / image"
            value={form.image}
            onChange={(v) => setField('image', v)}
            folder="awards"
          />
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
                  ? `Update ${formTypeLabel.toLowerCase()}`
                  : `Create ${formTypeLabel.toLowerCase()}`}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete entry?"
        message="This will remove it from the About Us Awards and Participants page."
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
