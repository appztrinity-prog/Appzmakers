import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/services';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaTable, FaThLarge, FaSearch, FaToggleOn, FaToggleOff } from 'react-icons/fa';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import ImageUploadField from './ImageUploadField';
import { resolveMediaUrl } from '../../utils/mediaUrl';

const IMAGE_FIELDS = [
  'image',
  'thumbnail',
  'photo',
  'logo',
  'banner',
  'background_image',
  'hero_image',
  'client_logo',
  'cover_image',
  'banner_image',
  'og_image',
  'featured_image',
  'profile_image',
  'profileImage',
];

export function DataTable({
  endpoint,
  columns,
  title,
  formFields = [],
  searchable = true,
  filters = [],
  statusField = 'status',
  allowStatusToggle,
  modalSize = 'md',
  extraActions,
}) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterValues, setFilterValues] = useState({});
  const [view, setView] = useState('table');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const queryClient = useQueryClient();
  const api = adminApi.crud(endpoint);
  const canEdit = formFields.length > 0;
  const canToggleStatus = allowStatusToggle ?? (canEdit || api.supportsStatusPatch);

  const { data, isLoading } = useQuery({
    queryKey: [endpoint, page, search, filterValues],
    queryFn: () => api.getAll({ page, limit: 8, search, ...filterValues }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: [endpoint] });

  const createMutation = useMutation({
    mutationFn: (d) => api.create(d),
    onSuccess: () => { invalidate(); toast.success('Created successfully'); closeForm(); },
    onError: (err) => {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        err?.response?.data?.errors?.[0]?.message ||
        'Failed to create';
      toast.error(message);
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, data: d }) => api.update(id, d),
    onSuccess: () => { invalidate(); toast.success('Updated successfully'); closeForm(); },
    onError: (err) => {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.errors?.[0]?.msg ||
        err?.response?.data?.errors?.[0]?.message ||
        'Failed to update';
      toast.error(message);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => { invalidate(); toast.success('Deleted successfully'); setDeleteId(null); },
    onError: () => toast.error('Failed to delete'),
  });

  const closeForm = () => { setShowForm(false); setEditItem(null); setForm({}); };

  const resolveDraftStatus = () => {
    const field =
      formFields.find((f) => f.name === statusField) ||
      formFields.find((f) => f.name === 'status') ||
      formFields.find((f) => f.name === 'isActive');
    if (!field) return { [statusField]: 'draft' };
    const opts = field.options || [];
    if (opts.some((o) => String(o.value) === 'draft')) return { [field.name]: 'draft' };
    if (opts.some((o) => String(o.value) === 'inactive')) return { [field.name]: 'inactive' };
    if (opts.some((o) => String(o.value) === 'pending')) return { [field.name]: 'pending' };
    if (opts.some((o) => String(o.value) === 'false')) return { [field.name]: 'false' };
    return { [field.name]: 'draft' };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editItem) updateMutation.mutate({ id: editItem.id, data: form });
    else createMutation.mutate(form);
  };

  const handleSaveDraft = () => {
    const payload = { ...form, ...resolveDraftStatus() };
    if (editItem) updateMutation.mutate({ id: editItem.id, data: payload });
    else createMutation.mutate(payload);
  };

  const openEdit = (item) => {
    setEditItem(item);
    const initial = {};
    formFields.forEach((f) => { initial[f.name] = item[f.name] ?? ''; });
    setForm(initial);
    setShowForm(true);
  };

  const openCreate = () => {
    setEditItem(null);
    const initial = {};
    formFields.forEach((f) => { initial[f.name] = f.defaultValue ?? ''; });
    setForm(initial);
    setShowForm(true);
  };

  const toggleStatus = (row) => {
    const current = row[statusField];
    const next = api.getNextStatus ? api.getNextStatus(current) : (current === 'active' || current === 'published' ? 'inactive' : 'active');
    if (api.supportsStatusPatch && api.patchStatus) {
      api.patchStatus(row.id, next).then(() => { invalidate(); toast.success('Status updated'); })
        .catch(() => toast.error('Failed to update status'));
      return;
    }
    updateMutation.mutate({ id: row.id, data: { [statusField]: next } });
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-between sm:items-start gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 shrink-0">
            <button type="button" onClick={() => setView('table')} className={`p-2 rounded ${view === 'table' ? 'bg-white dark:bg-gray-800 shadow text-primary-700 dark:text-blue-300' : 'text-gray-400 dark:text-gray-400'}`} aria-label="Table view"><FaTable /></button>
            <button type="button" onClick={() => setView('card')} className={`p-2 rounded ${view === 'card' ? 'bg-white dark:bg-gray-800 shadow text-primary-700 dark:text-blue-300' : 'text-gray-400 dark:text-gray-400'}`} aria-label="Card view"><FaThLarge /></button>
          </div>
          {canEdit && (
            <button type="button" onClick={openCreate} className="btn-primary text-sm !py-2 !px-4 flex items-center justify-center gap-2 flex-1 sm:flex-initial">
              <FaPlus /> Add New
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-4">
        {searchable && (
          <div className="relative flex-1 min-w-0 sm:min-w-[200px] sm:max-w-xs">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
            <input type="text" placeholder="Search..." className="input-field !pl-9" value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
        )}
        {filters.map((f) => (
          <select key={f.name} className="input-field w-full sm:w-auto sm:max-w-[180px]" value={filterValues[f.name] || ''}
            onChange={(e) => { setFilterValues({ ...filterValues, [f.name]: e.target.value }); setPage(1); }}>
            <option value="">{f.label}</option>
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-32 animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl" />)}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No records found</div>
      ) : view === 'table' ? (
        <>
          <div className="hidden md:block card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    {columns.map((col) => <th key={col.key} className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{col.label}</th>)}
                    <th className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      {columns.map((col) => (
                        <td key={col.key} className="px-4 py-3 text-gray-700 dark:text-gray-200">
                          {col.render ? col.render(row) : renderCell(col, row)}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {typeof extraActions === 'function' ? extraActions(row) : null}
                        {canToggleStatus && row[statusField] !== undefined && (
                          <button type="button" onClick={() => toggleStatus(row)} title="Toggle status" className="p-2 text-gray-400 hover:text-primary-600">
                            {row[statusField] === 'active' || row[statusField] === 'published' ? <FaToggleOn className="text-accent-500 text-lg" /> : <FaToggleOff className="text-lg" />}
                          </button>
                        )}
                        {canEdit && <button type="button" onClick={() => openEdit(row)} className="p-2 text-primary-600 hover:bg-primary-50 rounded"><FaEdit /></button>}
                        <button type="button" onClick={() => setDeleteId(row.id)} className="p-2 text-red-500 hover:bg-red-50 rounded"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden space-y-3">
            {rows.map((row) => {
              const imageKey = IMAGE_FIELDS.find((k) => row[k]);
              return (
                <div key={row.id} className="card p-4 dark:bg-gray-800 dark:border-gray-700">
                  {imageKey && <img src={resolveMediaUrl(row[imageKey])} alt="" className="w-full h-32 object-cover rounded-lg mb-3" />}
                  {columns.map((col) => (
                    <div key={col.key} className="flex justify-between gap-3 py-1 text-sm border-b border-gray-50 dark:border-gray-700 last:border-0">
                      <span className="text-gray-400 shrink-0">{col.label}</span>
                      <span className="text-gray-700 dark:text-gray-200 text-right truncate">{col.render ? col.render(row) : renderCell(col, row)}</span>
                    </div>
                  ))}
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                    {typeof extraActions === 'function' ? extraActions(row) : null}
                    {canToggleStatus && row[statusField] !== undefined && (
                      <button type="button" onClick={() => toggleStatus(row)} className="p-2 text-gray-400 hover:text-primary-600">
                        {row[statusField] === 'active' || row[statusField] === 'published' ? <FaToggleOn className="text-accent-500 text-lg" /> : <FaToggleOff className="text-lg" />}
                      </button>
                    )}
                    {canEdit && <button type="button" onClick={() => openEdit(row)} className="p-2 text-primary-600 hover:bg-primary-50 rounded ml-auto"><FaEdit /></button>}
                    <button type="button" onClick={() => setDeleteId(row.id)} className="p-2 text-red-500 hover:bg-red-50 rounded"><FaTrash /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map((row) => {
            const imageKey = IMAGE_FIELDS.find((k) => row[k]);
            return (
              <div key={row.id} className="card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
                {imageKey && <img src={resolveMediaUrl(row[imageKey])} alt="" className="w-full h-36 object-cover" />}
                <div className="p-4">
                  {columns.slice(0, 3).map((col) => (
                    <div key={col.key} className="flex justify-between gap-2 py-0.5 text-sm">
                      <span className="text-gray-400">{col.label}</span>
                      <span className="text-gray-700 dark:text-gray-200 text-right truncate">{col.render ? col.render(row) : renderCell(col, row)}</span>
                    </div>
                  ))}
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                    {typeof extraActions === 'function' ? extraActions(row) : null}
                    {canToggleStatus && row[statusField] !== undefined && (
                      <button onClick={() => toggleStatus(row)} className="p-2 text-gray-400 hover:text-primary-600">
                        {row[statusField] === 'active' || row[statusField] === 'published' ? <FaToggleOn className="text-accent-500 text-lg" /> : <FaToggleOff className="text-lg" />}
                      </button>
                    )}
                    {canEdit && <button onClick={() => openEdit(row)} className="p-2 text-primary-600 hover:bg-primary-50 rounded ml-auto"><FaEdit /></button>}
                    <button onClick={() => setDeleteId(row.id)} className="p-2 text-red-500 hover:bg-red-50 rounded"><FaTrash /></button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Prev</button>
          <span className="py-2 text-sm text-gray-500 dark:text-gray-400">Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !py-1.5 !px-3 disabled:opacity-40">Next</button>
        </div>
      )}

      <Modal open={showForm} onClose={closeForm} title={`${editItem ? 'Edit' : 'Create'} ${title}`} size={modalSize}>
        <form onSubmit={handleSubmit} className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          {formFields.map((field) => (
            <div key={field.name}>
              {IMAGE_FIELDS.includes(field.name) ? (
                <ImageUploadField label={field.label} value={form[field.name]} onChange={(v) => setForm({ ...form, [field.name]: v })} />
              ) : (
                <>
                  <label className="label dark:text-gray-300">{field.label}</label>
                  {field.type === 'custom' ? (
                    field.render(form, setForm)
                  ) : field.type === 'textarea' ? (
                    <textarea className="input-field" rows={3} value={form[field.name] || ''} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} />
                  ) : field.type === 'select' ? (
                    <select className="input-field" value={form[field.name] ?? ''} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}>
                      {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : field.type === 'checkbox' ? (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={!!form[field.name]} onChange={(e) => setForm({ ...form, [field.name]: e.target.checked ? 1 : 0 })} />
                      <span className="text-sm text-gray-600">Enabled</span>
                    </label>
                  ) : (
                    <input type={field.type || 'text'} className="input-field" value={form[field.name] ?? ''} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} />
                  )}
                </>
              )}
            </div>
          ))}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="btn-outline flex-1"
            >
              {createMutation.isPending || updateMutation.isPending ? 'Saving…' : 'Save draft'}
            </button>
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary flex-1">
              {editItem ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteMutation.mutate(deleteId)} />
    </div>
  );
}

function renderCell(col, row) {
  const val = row[col.key];
  if (col.type === 'status') {
    const active = val === 'active' || val === 'published';
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{val}</span>;
  }
  if (col.type === 'image') return val ? <img src={resolveMediaUrl(val)} alt="" className="w-10 h-10 rounded object-cover" /> : '—';
  if (col.type === 'date') return val ? new Date(val).toLocaleDateString() : '—';
  return String(val ?? '').slice(0, 60);
}

export default DataTable;
