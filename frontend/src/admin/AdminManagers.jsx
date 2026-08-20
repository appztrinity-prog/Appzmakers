import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaPlus, FaSearch, FaTrash, FaUserShield } from 'react-icons/fa';
import { adminApi } from '../api/services';
import { formatAdminRole } from '../utils/adminRoles';
import {
  getApiErrorMessage,
  mapManagerFormErrors,
  isValidEmail,
  EMAIL_HELP,
  PASSWORD_HELP,
  validateManagerFullName,
  getPasswordValidationError,
} from '../utils/apiError';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';

const STATUS_STYLES = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-600',
};

const EMPTY_FORM = {
  full_name: '',
  email: '',
  password: '',
  status: 'active',
};

function formatStatus(value) {
  return String(value || 'inactive').replace(/\b\w/g, (c) => c.toUpperCase());
}

function toForm(row) {
  if (!row) return null;
  return {
    full_name: row.full_name || row.fullName || row.name || '',
    email: row.email || '',
    password: '',
    status: row.status || (row.is_active ?? row.isActive ? 'active' : 'inactive'),
  };
}

function formatLastLogin(value) {
  if (!value) return 'Never';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
}

export default function AdminManagers() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('managers');

  const { data, isLoading } = useQuery({
    queryKey: ['managers', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 12,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['managers'] });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editItem ? api.update(editItem.id, payload) : api.create(payload)),
    onSuccess: () => {
      toast.success(editItem ? 'Manager updated' : 'Manager created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      const mapped = mapManagerFormErrors(err);
      if (Object.keys(mapped).length) setErrors((prev) => ({ ...prev, ...mapped }));
      toast.error(getApiErrorMessage(err, 'Failed to save manager'));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Manager removed');
      setDeleteId(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete manager'));
    },
  });

  const toggleStatus = async (row) => {
    const next = row.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patchStatus(row.id, next);
      toast.success(next === 'active' ? 'Manager can sign in again' : 'Manager deactivated');
      invalidate();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status'));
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

  const validateField = (name, value) => {
    if (name === 'full_name') return validateManagerFullName(value);
    if (name === 'email') {
      const trimmed = String(value || '').trim();
      if (!trimmed) return 'Email is required.';
      if (!isValidEmail(trimmed)) return EMAIL_HELP;
      return '';
    }
    if (name === 'password') {
      return getPasswordValidationError(value, { required: !editItem });
    }
    return '';
  };

  const handleBlur = (name) => {
    const error = validateField(name, form[name]);
    setErrors((prev) => {
      const next = { ...prev };
      if (error) next[name] = error;
      else delete next[name];
      return next;
    });
  };

  const validateForm = () => {
    const next = {};
    const nameError = validateManagerFullName(form.full_name);
    if (nameError) next.full_name = nameError;

    const email = String(form.email || '').trim();
    if (!email) next.email = 'Email is required.';
    else if (!isValidEmail(email)) next.email = EMAIL_HELP;

    const passwordError = getPasswordValidationError(form.password, { required: !editItem });
    if (passwordError) next.password = passwordError;

    return next;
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
    const next = validateForm();
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error(Object.values(next)[0]);
      return;
    }

    const payload = {
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      status: form.status,
    };
    if (form.password?.trim()) payload.password = form.password.trim();
    saveMutation.mutate(payload);
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">Managers</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create and manage manager accounts. Managers can access the admin panel except Website Settings.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> Add manager
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search name or email…"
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
          <FaUserShield className="mx-auto mb-3 text-3xl opacity-40" />
          No managers yet. Add a manager to delegate admin work without website settings access.
        </div>
      ) : (
        <div className="card overflow-hidden dark:border-gray-700 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Manager</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Role</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Last login</th>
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
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {row.full_name || row.fullName}
                      </div>
                      <div className="text-xs text-gray-500">{row.email}</div>
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-300">
                      {formatAdminRole(row.role || 'manager')}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                      {formatLastLogin(row.last_login || row.lastLogin)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStatus(row)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.inactive}`}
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
        title={editItem ? 'Edit manager' : 'New manager'}
        subtitle="Managers have full admin access except Website Settings."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Full name <span className="text-rose-500">*</span>
            </label>
            <input
              className={`input-field ${errors.full_name ? '!border-rose-400 focus:!border-rose-400 focus:!ring-rose-400/20' : ''}`}
              value={form.full_name}
              onChange={(e) => setField('full_name', e.target.value)}
              onBlur={() => handleBlur('full_name')}
              placeholder="Operations Manager"
              autoFocus
            />
            {errors.full_name && <p className="mt-1 text-xs text-rose-500">{errors.full_name}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Email <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              autoComplete="email"
              className={`input-field ${errors.email ? '!border-rose-400 focus:!border-rose-400 focus:!ring-rose-400/20' : ''}`}
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              onBlur={() => handleBlur('email')}
              placeholder="manager@company.com"
            />
            {errors.email ? (
              <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
            ) : (
              <p className="mt-1 text-xs text-gray-400">{EMAIL_HELP}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Password {!editItem && <span className="text-rose-500">*</span>}
            </label>
            <input
              type="password"
              autoComplete="new-password"
              className={`input-field ${errors.password ? '!border-rose-400 focus:!border-rose-400 focus:!ring-rose-400/20' : ''}`}
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
              onBlur={() => handleBlur('password')}
              placeholder={editItem ? 'Leave blank to keep current password' : 'Create a secure password'}
            />
            {errors.password ? (
              <p className="mt-1 text-xs text-rose-500">{errors.password}</p>
            ) : (
              <p className="mt-1 text-xs text-gray-400">{PASSWORD_HELP}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
            <select
              className="input-field"
              value={form.status}
              onChange={(e) => setField('status', e.target.value)}
            >
              <option value="active">Active — can sign in</option>
              <option value="inactive">Inactive — blocked from sign in</option>
            </select>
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
              {saveMutation.isPending ? 'Saving…' : editItem ? 'Save changes' : 'Create manager'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete manager?"
        message="This manager account will be permanently removed and will no longer be able to sign in."
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
