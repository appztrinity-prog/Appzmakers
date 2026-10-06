import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaPlus, FaSearch, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';

const STATUS_STYLES = {
  active: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  inactive: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
};

const EMPTY_FORM = {
  name: '',
  description: '',
  sort_order: 0,
  status: 'active',
};

function isActiveRow(row) {
  if (typeof row?.isActive === 'boolean') return row.isActive;
  if (typeof row?.is_active === 'boolean') return row.is_active;
  return row?.status !== 'inactive';
}

function toStatus(row) {
  return isActiveRow(row) ? 'active' : 'inactive';
}

export default function AdminServiceCategories({ embedded = false }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-service-categories'],
    queryFn: () => adminApi.getServiceCategories(),
  });

  const allRows = data?.data || [];
  const rows = allRows.filter((row) => {
    const q = search.trim().toLowerCase();
    const status = toStatus(row);
    if (statusFilter && status !== statusFilter) return false;
    if (!q) return true;
    return (
      String(row.name || '')
        .toLowerCase()
        .includes(q) ||
      String(row.slug || '')
        .toLowerCase()
        .includes(q) ||
      String(row.description || '')
        .toLowerCase()
        .includes(q)
    );
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-service-categories'] });
    queryClient.invalidateQueries({ queryKey: ['service-categories-catalog'] });
    queryClient.invalidateQueries({ queryKey: ['services-mega-menu'] });
    queryClient.invalidateQueries({ queryKey: ['services-mega-menu-list'] });
    queryClient.invalidateQueries({ queryKey: ['services'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editItem
        ? adminApi.updateServiceCategory(editItem.id, payload)
        : adminApi.createAdminServiceCategory(payload),
    onSuccess: () => {
      toast.success(editItem ? 'Category updated' : 'Category created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save category'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminApi.deleteServiceCategory(id),
    onSuccess: () => {
      toast.success('Category deleted');
      setDeleteId(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to delete category');
    },
  });

  const toggleStatus = async (row) => {
    const currentlyActive = isActiveRow(row);
    const next = currentlyActive ? 'inactive' : 'active';
    try {
      await adminApi.patchServiceCategoryStatus(row.id, next);
      toast.success(
        next === 'active'
          ? 'Category visible on Services page & mega menu'
          : 'Category hidden from public site'
      );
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
    setForm({
      name: row.name || '',
      description: row.description || '',
      sort_order: row.sortOrder ?? row.sort_order ?? 0,
      status: toStatus(row),
    });
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!String(form.name || '').trim()) next.name = 'Category name is required';
    setErrors(next);
    if (Object.keys(next).length) return;

    saveMutation.mutate({
      name: String(form.name).trim(),
      description: form.description || null,
      sortOrder: Number(form.sort_order) || 0,
      status: form.status || 'active',
      isActive: form.status === 'active',
    });
  };

  const handleSaveDraft = () => {
    const next = {};
    if (!String(form.name || '').trim()) next.name = 'Category name is required';
    setErrors(next);
    if (Object.keys(next).length) return;

    saveMutation.mutate({
      name: String(form.name).trim(),
      description: form.description || null,
      sortOrder: Number(form.sort_order) || 0,
      status: 'inactive',
      isActive: false,
    });
  };

  const deleteTarget = allRows.find((r) => r.id === deleteId);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          {!embedded ? (
            <>
              <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">
                Service main categories
              </h1>
              <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                Group services for the Services page and mega menu. Inactive categories stay hidden
                publicly.
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Group services for the Services page and mega menu. Inactive categories stay hidden
              publicly.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary inline-flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> Add category
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input-field !pl-10"
            placeholder="Search categories…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field sm:w-44"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All visibility</option>
          <option value="active">Visible</option>
          <option value="inactive">Hidden</option>
        </select>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800">
          Loading categories…
        </div>
      ) : !rows.length ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-800">
          <p className="text-sm text-gray-500">
            No main categories yet. Add one to organize services in the nav and /services page.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Category</th>
                  <th className="px-4 py-3 text-left font-semibold">Slug</th>
                  <th className="px-4 py-3 text-left font-semibold">Services</th>
                  <th className="px-4 py-3 text-left font-semibold">Order</th>
                  <th className="px-4 py-3 text-left font-semibold">Visibility</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const status = toStatus(row);
                  return (
                    <tr
                      key={row.id}
                      className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold text-gray-900 dark:text-white">{row.name}</div>
                        {row.description ? (
                          <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">{row.description}</p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{row.slug}</td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        {row.serviceCount ?? 0}
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">
                        {row.sortOrder ?? row.sort_order ?? 0}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}
                        >
                          {status === 'active' ? 'Visible' : 'Hidden'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => toggleStatus(row)}
                          className="px-2 text-xs font-semibold text-primary-700 underline"
                        >
                          {status === 'active' ? 'Hide' : 'Show'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="rounded p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30"
                          title="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteId(row.id)}
                          className="rounded p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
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

      <Modal
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditItem(null);
        }}
        title={editItem ? 'Edit main category' : 'Add main category'}
        subtitle="Visible categories appear in Services nav and on /services."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Name <span className="text-rose-500">*</span>
            </label>
            <input
              className={`input-field ${errors.name ? '!border-rose-400' : ''}`}
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="e.g. Web Development"
              autoFocus
            />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              className="input-field resize-y"
              rows={3}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Optional short description"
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
                value={form.sort_order}
                onChange={(e) => setField('sort_order', e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Visibility
              </label>
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
              >
                <option value="active">Visible — show on website</option>
                <option value="inactive">Hidden — admin only</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saveMutation.isPending}
              className="btn-outline !py-2 !px-4 text-sm"
            >
              {saveMutation.isPending ? 'Saving…' : 'Save draft'}
            </button>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="btn-primary !py-2 !px-5 text-sm"
            >
              {saveMutation.isPending ? 'Saving…' : editItem ? 'Save changes' : 'Create category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        loading={deleteMutation.isPending}
        title="Delete main category?"
        message={
          deleteTarget?.serviceCount
            ? `"${deleteTarget.name}" has ${deleteTarget.serviceCount} linked service(s). Deleting will unlink those services (they keep working under “More Services” until reassigned).`
            : `Delete "${deleteTarget?.name || 'this category'}"? This cannot be undone.`
        }
        confirmLabel="Delete"
        danger
      />
    </div>
  );
}
