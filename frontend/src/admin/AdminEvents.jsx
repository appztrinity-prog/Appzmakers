import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaEye, FaPlus, FaSearch, FaStar, FaRegStar, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import { resolveMediaUrl } from '../utils/mediaUrl';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';
import EventFormModal, { toLocalInput } from './components/EventFormModal';

const STATUS_STYLES = {
  published: 'bg-green-100 text-green-700',
  draft: 'bg-gray-100 text-gray-600',
  completed: 'bg-slate-100 text-slate-700',
  cancelled: 'bg-red-100 text-red-700',
  archived: 'bg-amber-100 text-amber-800',
};

function formatStatus(value) {
  return String(value || 'draft').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatWhen(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function toForm(row) {
  if (!row) return null;
  const start = row.startDate || row.start_date || row.event_date;
  const end = row.endDate || row.end_date;
  const deadline = row.registrationDeadline || row.registration_deadline;
  return {
    title: row.title || '',
    short_description: row.short_description || row.shortDescription || '',
    description: row.description || '',
    banner: row.banner || row.coverImage || '',
    event_type: row.event_type || row.eventType || 'webinar',
    mode: row.mode || 'online',
    venue: row.venue || row.venueName || '',
    city: row.city || '',
    country: row.country || '',
    meeting_link: row.meeting_link || row.meetingLink || '',
    startDate: toLocalInput(start),
    endDate: toLocalInput(end),
    registrationDeadline: toLocalInput(deadline),
    capacity: row.capacity ?? 100,
    is_featured: !!(row.is_featured ?? row.isFeatured),
    status: row.status || 'draft',
  };
}

export default function AdminEvents() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('events');

  const { data, isLoading } = useQuery({
    queryKey: ['events', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const { data: detailRes, isLoading: detailLoading } = useQuery({
    queryKey: ['event-detail', viewId],
    queryFn: () => api.getById(viewId),
    enabled: !!viewId,
  });

  const { data: regsRes } = useQuery({
    queryKey: ['event-registrations', viewId],
    queryFn: () => adminApi.getEventRegistrations(viewId, { page: 1, limit: 20 }),
    enabled: !!viewId,
  });

  const detail = detailRes?.data || null;
  const registrations = regsRes?.data || [];
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['events'] });
    if (viewId) {
      queryClient.invalidateQueries({ queryKey: ['event-detail', viewId] });
      queryClient.invalidateQueries({ queryKey: ['event-registrations', viewId] });
    }
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editItem ? api.update(editItem.id, payload) : api.create(payload),
    onSuccess: () => {
      toast.success(editItem ? 'Event updated' : 'Event created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save event'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Event deleted');
      setDeleteId(null);
      if (viewId === deleteId) setViewId(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete event'),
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
      await adminApi.patchFeatured('events', row.id, !(row.is_featured ?? row.isFeatured));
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
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">Events</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Publish workshops and webinars to the public Events page. Only published upcoming events are listed for visitors.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setEditItem(null); setShowForm(true); }}
          className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> New event
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search title or venue…"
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
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">No events found</div>
      ) : (
        <>
          <div className="card hidden overflow-hidden dark:border-gray-700 dark:bg-gray-800 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Event</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">When</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Venue</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {row.banner ? (
                            <img src={resolveMediaUrl(row.banner)} alt="" className="h-12 w-16 rounded object-cover" />
                          ) : (
                            <div className="flex h-12 w-16 items-center justify-center rounded bg-slate-100 text-[10px] text-gray-400">No image</div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                              <span className="truncate">{row.title}</span>
                              {(row.is_featured || row.isFeatured) && <FaStar className="shrink-0 text-amber-400" />}
                            </div>
                            <div className="text-xs capitalize text-gray-400">
                              {row.event_type || row.eventType || 'event'} · {row.mode || 'offline'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {formatWhen(row.startDate || row.event_date)}
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{row.venue || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.draft}`}>
                          {formatStatus(row.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button type="button" onClick={() => toggleFeatured(row)} className="p-2 text-gray-400 hover:text-amber-500" title="Featured">
                          {row.is_featured || row.isFeatured ? <FaStar className="text-amber-400" /> : <FaRegStar />}
                        </button>
                        <button type="button" onClick={() => setViewId(row.id)} className="p-2 text-gray-500 hover:text-primary-700" title="View"><FaEye /></button>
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
                {row.banner && <img src={resolveMediaUrl(row.banner)} alt="" className="mb-3 h-36 w-full rounded-lg object-cover" />}
                <div className="font-semibold text-gray-900 dark:text-white">{row.title}</div>
                <div className="mt-1 text-xs text-gray-400">{formatWhen(row.startDate || row.event_date)} · {row.venue || 'Online'}</div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.draft}`}>
                    {formatStatus(row.status)}
                  </span>
                  <button type="button" onClick={() => setViewId(row.id)} className="text-xs font-semibold text-primary-700">View</button>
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

      <EventFormModal
        open={showForm}
        onClose={() => { setShowForm(false); setEditItem(null); }}
        editItem={editItem}
        initialForm={toForm(editItem)}
        onSubmit={(payload) => saveMutation.mutate(payload)}
        isPending={saveMutation.isPending}
      />

      <Modal
        open={!!viewId}
        onClose={() => setViewId(null)}
        title={detail?.title || 'Event'}
        size="lg"
      >
        {detailLoading || !detail ? (
          <div className="h-40 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-700" />
        ) : (
          <div className="space-y-4">
            {(detail.banner || detail.coverImage) && (
              <img src={resolveMediaUrl(detail.banner || detail.coverImage)} alt="" className="h-48 w-full rounded-xl object-cover" />
            )}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-0.5 font-semibold ${STATUS_STYLES[detail.status] || STATUS_STYLES.draft}`}>
                {formatStatus(detail.status)}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold capitalize text-slate-700">
                {detail.event_type || detail.eventType} · {detail.mode}
              </span>
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-gray-400">Starts</dt>
                <dd className="font-medium text-gray-800 dark:text-gray-200">{formatWhen(detail.startDate || detail.event_date)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-gray-400">Ends</dt>
                <dd className="font-medium text-gray-800 dark:text-gray-200">{formatWhen(detail.endDate || detail.end_date)}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-gray-400">Venue</dt>
                <dd className="font-medium text-gray-800 dark:text-gray-200">{detail.venue || detail.venueName || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-gray-400">Seats</dt>
                <dd className="font-medium text-gray-800 dark:text-gray-200">
                  {detail.availableSeats ?? detail.available_seats ?? '—'} / {detail.capacity ?? '—'}
                </dd>
              </div>
            </dl>
            {detail.description && (
              <p className="whitespace-pre-wrap text-sm text-gray-600 dark:text-gray-300">{detail.description}</p>
            )}

            <div>
              <h4 className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
                Registrations ({registrations.length})
              </h4>
              {registrations.length === 0 ? (
                <p className="text-sm text-gray-400">No registrations yet.</p>
              ) : (
                <ul className="divide-y divide-gray-100 rounded-xl border border-gray-100 dark:divide-gray-700 dark:border-gray-700">
                  {registrations.map((r) => (
                    <li key={r.id} className="px-3 py-2 text-sm">
                      <div className="font-medium text-gray-800 dark:text-gray-100">{r.fullName || r.name}</div>
                      <div className="text-xs text-gray-500">{r.email}{r.company ? ` · ${r.company}` : ''}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex gap-2 border-t border-gray-100 pt-4 dark:border-gray-700">
              <button type="button" className="btn-outline flex-1" onClick={() => setViewId(null)}>Close</button>
              <button
                type="button"
                className="btn-primary flex-1"
                onClick={() => { setEditItem(detail); setViewId(null); setShowForm(true); }}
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
        title="Delete this event?"
        message="This removes the event from the admin and public website."
      />
    </div>
  );
}
