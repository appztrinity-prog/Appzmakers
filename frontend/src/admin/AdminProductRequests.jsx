import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaSearch, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import ConfirmDialog from './components/ConfirmDialog';

const STATUS_OPTIONS = [
  'submitted',
  'under_review',
  'contacted',
  'completed',
  'cancelled',
];

const TYPE_OPTIONS = [
  { value: '', label: 'All types' },
  { value: 'book_demo', label: 'Book Demo' },
  { value: 'order_product', label: 'Order Product' },
];

const formatLabel = (value) =>
  String(value || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const typeLabel = (t) =>
  t === 'order_product' ? 'Order Product' : t === 'book_demo' ? 'Book Demo' : formatLabel(t);

export default function AdminProductRequests() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const api = adminApi.crud('product-requests');

  const { data, isLoading } = useQuery({
    queryKey: ['product-requests', page, search, statusFilter, typeFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(typeFilter ? { requestType: typeFilter } : {}),
      }),
  });

  const { data: detailRes, isLoading: detailLoading } = useQuery({
    queryKey: ['product-request-detail', selectedId],
    queryFn: () => adminApi.getProductRequest(selectedId),
    enabled: !!selectedId,
  });

  const detail = detailRes?.data || null;
  const rows = data?.data || [];
  const pagination = data?.pagination;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['product-requests'] });
    if (selectedId) {
      queryClient.invalidateQueries({ queryKey: ['product-request-detail', selectedId] });
    }
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Request deleted');
      if (selectedId === deleteId) setSelectedId(null);
      setDeleteId(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to delete');
    },
  });

  const updateStatus = async (status) => {
    if (!selectedId) return;
    try {
      setStatusUpdating(true);
      await adminApi.updateProductRequestStatus(selectedId, status);
      toast.success('Status updated');
      invalidate();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <div>
      <div className="mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          Product requests
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Book Demo and Order Product submissions from product pages.
        </p>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 min-w-0 sm:min-w-[220px] sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search name, email, reference…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[200px]"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value || 'all'} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[200px]"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {formatLabel(s)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700"
                />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">
              No requests found
            </div>
          ) : (
            <div className="card overflow-hidden dark:bg-gray-800 dark:border-gray-700">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">Reference</th>
                      <th className="px-4 py-3 text-left font-semibold">Type</th>
                      <th className="px-4 py-3 text-left font-semibold">Contact</th>
                      <th className="px-4 py-3 text-left font-semibold">Product</th>
                      <th className="px-4 py-3 text-left font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {rows.map((row) => (
                      <tr
                        key={row.id}
                        className={`cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-900/40 ${
                          selectedId === row.id ? 'bg-primary-50/80 dark:bg-primary-900/20' : ''
                        }`}
                        onClick={() => setSelectedId(row.id)}
                      >
                        <td className="px-4 py-3 font-medium">
                          {row.request_number || row.requestNumber}
                        </td>
                        <td className="px-4 py-3">
                          {typeLabel(row.request_type || row.requestType)}
                        </td>
                        <td className="px-4 py-3">
                          <div>{row.fullName || row.name}</div>
                          <div className="text-xs text-gray-500">{row.email}</div>
                        </td>
                        <td className="px-4 py-3">
                          {row.product?.name || '—'}
                        </td>
                        <td className="px-4 py-3 capitalize">
                          {formatLabel(row.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {pagination && pagination.totalPages > 1 ? (
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium disabled:opacity-40 dark:border-gray-600"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="self-center text-sm text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium disabled:opacity-40 dark:border-gray-600"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          ) : null}
        </div>

        <div className="card p-5 dark:bg-gray-800 dark:border-gray-700">
          {!selectedId ? (
            <p className="text-sm text-gray-500">Select a request to view details.</p>
          ) : detailLoading ? (
            <div className="h-40 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
          ) : !detail ? (
            <p className="text-sm text-red-500">Could not load details.</p>
          ) : (
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Reference</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {detail.request_number || detail.requestNumber}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Type</p>
                <p>{typeLabel(detail.request_type || detail.requestType)}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Product</p>
                <p>{detail.product?.name || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Country</p>
                <p>{detail.country || detail.country_name || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Name</p>
                <p>{detail.fullName || detail.name}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Email / Phone</p>
                <p>{detail.email}</p>
                <p>{detail.phone}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Company details</p>
                <p className="whitespace-pre-line text-gray-700 dark:text-gray-300">
                  {detail.company_details || detail.companyDetails}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Address</p>
                <p className="whitespace-pre-line text-gray-700 dark:text-gray-300">
                  {detail.address}
                </p>
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-gray-400">Status</label>
                <select
                  className="input-field mt-1 w-full"
                  value={detail.status}
                  disabled={statusUpdating}
                  onChange={(e) => updateStatus(e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {formatLabel(s)}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-2 text-sm text-red-600 hover:underline"
                onClick={() => setDeleteId(selectedId)}
              >
                <FaTrash className="text-xs" /> Delete request
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete product request?"
        message="This cannot be undone."
        confirmLabel="Delete"
        onConfirm={() => deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
