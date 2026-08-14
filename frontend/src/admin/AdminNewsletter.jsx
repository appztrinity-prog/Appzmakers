import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEye, FaPaperPlane, FaSearch, FaTrash, FaUserSlash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';

const STATUS_STYLES = {
  subscribed: 'bg-green-100 text-green-700',
  active: 'bg-green-100 text-green-700',
  unsubscribed: 'bg-amber-100 text-amber-800',
  pending_verification: 'bg-gray-100 text-gray-600',
  blocked: 'bg-red-100 text-red-700',
};

function formatStatus(value) {
  if (value === 'subscribed' || value === 'active') return 'Active';
  return String(value || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase()) || '—';
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function AdminNewsletter() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [viewItem, setViewItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [unsubscribeId, setUnsubscribeId] = useState(null);
  const [showComposer, setShowComposer] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [composerErrors, setComposerErrors] = useState({});
  const [confirmSend, setConfirmSend] = useState(false);
  const [sendResult, setSendResult] = useState(null);

  const { data: statsData } = useQuery({
    queryKey: ['newsletter-stats'],
    queryFn: adminApi.getNewsletterStats,
  });
  const stats = statsData?.data || {};
  const activeCount = Number(stats.activeSubscribers || 0);

  const { data, isLoading } = useQuery({
    queryKey: ['newsletter-subscribers', page, search, statusFilter],
    queryFn: () =>
      adminApi.getNewsletterSubscribers({
        page,
        limit: 10,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['newsletter-subscribers'] });
    queryClient.invalidateQueries({ queryKey: ['newsletter-stats'] });
  };

  const deleteMutation = useMutation({
    mutationFn: (id) => adminApi.deleteNewsletterSubscriber(id),
    onSuccess: () => {
      toast.success('Subscriber deleted');
      setDeleteId(null);
      if (viewItem?.id === deleteId) setViewItem(null);
      invalidate();
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to delete subscriber'),
  });

  const unsubscribeMutation = useMutation({
    mutationFn: (id) => adminApi.unsubscribeNewsletterSubscriber(id),
    onSuccess: () => {
      toast.success('Subscriber unsubscribed');
      setUnsubscribeId(null);
      invalidate();
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to unsubscribe'),
  });

  const sendMutation = useMutation({
    mutationFn: (payload) => adminApi.sendNewsletter(payload),
    onSuccess: (body) => {
      setConfirmSend(false);
      setShowComposer(false);
      setSubject('');
      setMessage('');
      setSendResult(body?.data || body);
      invalidate();
    },
    onError: (err) => {
      setConfirmSend(false);
      toast.error(
        err?.response?.data?.message ||
          'Unable to send newsletter. Please try again.'
      );
    },
  });

  const validateComposer = () => {
    const next = {};
    if (!subject.trim()) next.subject = 'Subject is required';
    else if (subject.trim().length < 3) next.subject = 'Subject must be at least 3 characters';
    if (!message.trim()) next.message = 'Message is required';
    else if (message.trim().length < 10) next.message = 'Message must be at least 10 characters';
    setComposerErrors(next);
    return Object.keys(next).length === 0;
  };

  const openSendConfirm = (e) => {
    e.preventDefault();
    if (!validateComposer()) return;
    if (!activeCount) {
      toast.error('There are no active subscribers to send this newsletter to.');
      return;
    }
    setConfirmSend(true);
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">Newsletter</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage subscribers and send newsletters to active readers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setComposerErrors({});
            setShowComposer(true);
          }}
          className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPaperPlane /> Send Newsletter
        </button>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="card p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">Total Subscribers</div>
          <div className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white">{stats.totalSubscribers ?? 0}</div>
        </div>
        <div className="card p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">Active</div>
          <div className="mt-2 text-3xl font-extrabold text-green-700">{stats.activeSubscribers ?? 0}</div>
        </div>
        <div className="card p-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="text-xs font-semibold uppercase tracking-wide text-gray-400">Unsubscribed</div>
          <div className="mt-2 text-3xl font-extrabold text-amber-700">{stats.unsubscribed ?? 0}</div>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search by email…"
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
          <option value="active">Active</option>
          <option value="unsubscribed">Unsubscribed</option>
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
          No newsletter subscribers yet.
        </div>
      ) : (
        <>
          <div className="card hidden overflow-hidden dark:border-gray-700 dark:bg-gray-800 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Email</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Date</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40">
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{row.email}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.pending_verification}`}>
                          {formatStatus(row.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {formatDate(row.subscribedAt || row.subscribed_at || row.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button type="button" onClick={() => setViewItem(row)} className="p-2 text-gray-500 hover:text-primary-700" title="View"><FaEye /></button>
                        {row.status === 'subscribed' && (
                          <button type="button" onClick={() => setUnsubscribeId(row.id)} className="p-2 text-amber-600 hover:bg-amber-50 rounded" title="Unsubscribe"><FaUserSlash /></button>
                        )}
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
                <div className="font-semibold text-gray-900 dark:text-white break-all">{row.email}</div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.pending_verification}`}>
                    {formatStatus(row.status)}
                  </span>
                  <span className="text-xs text-gray-400">{formatDate(row.subscribedAt || row.createdAt)}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setViewItem(row)} className="text-xs font-semibold text-primary-700">View</button>
                  {row.status === 'subscribed' && (
                    <button type="button" onClick={() => setUnsubscribeId(row.id)} className="text-xs font-semibold text-amber-700">Unsubscribe</button>
                  )}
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
        open={showComposer}
        onClose={sendMutation.isPending ? undefined : () => { setShowComposer(false); setConfirmSend(false); }}
        title="Send Newsletter"
        subtitle={`${activeCount} active subscriber${activeCount === 1 ? '' : 's'} will receive this email.`}
        size="lg"
        closeOnBackdrop={!sendMutation.isPending}
      >
        <form onSubmit={openSendConfirm} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Recipients</label>
            <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900/40 dark:text-gray-200">
              All Active Subscribers
              <div className="mt-1 text-xs text-gray-500">
                {activeCount} active subscriber{activeCount === 1 ? '' : 's'} will receive this email.
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="nl-subject" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Subject <span className="text-rose-500">*</span>
            </label>
            <input
              id="nl-subject"
              className={`input-field ${composerErrors.subject ? '!border-rose-400' : ''}`}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="August product update"
              disabled={sendMutation.isPending}
            />
            {composerErrors.subject && <p className="mt-1 text-xs text-rose-500">{composerErrors.subject}</p>}
          </div>
          <div>
            <label htmlFor="nl-message" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Email Content <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="nl-message"
              rows={8}
              className={`input-field ${composerErrors.message ? '!border-rose-400' : ''}`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write the newsletter message…"
              disabled={sendMutation.isPending}
            />
            {composerErrors.message && <p className="mt-1 text-xs text-rose-500">{composerErrors.message}</p>}
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              disabled={sendMutation.isPending}
              onClick={() => setShowComposer(false)}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
            <button type="submit" disabled={sendMutation.isPending} className="btn-primary flex-1">
              {sendMutation.isPending ? 'Sending Newsletter...' : 'Send Newsletter'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmSend}
        onClose={() => !sendMutation.isPending && setConfirmSend(false)}
        onConfirm={() => sendMutation.mutate({ subject: subject.trim(), message: message.trim() })}
        title="Send newsletter?"
        message={`Are you sure you want to send this newsletter to ${activeCount} active subscriber${activeCount === 1 ? '' : 's'}?`}
        confirmLabel={sendMutation.isPending ? 'Sending Newsletter...' : 'Send Newsletter'}
        loadingLabel="Sending Newsletter..."
        loading={sendMutation.isPending}
        danger={false}
      />

      <Modal
        open={!!sendResult}
        onClose={() => setSendResult(null)}
        title="Newsletter Sent Successfully"
        size="md"
      >
        {sendResult && (
          <div className="space-y-3 text-sm text-gray-700 dark:text-gray-200">
            <p>{sendResult.message || 'Newsletter sent successfully.'}</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-900/40">
                <div className="text-xs text-gray-400">Total recipients</div>
                <div className="mt-1 text-xl font-bold">{sendResult.totalRecipients ?? 0}</div>
              </div>
              <div className="rounded-xl bg-green-50 p-3 dark:bg-green-900/20">
                <div className="text-xs text-green-700">Successfully sent</div>
                <div className="mt-1 text-xl font-bold text-green-700">{sendResult.successful ?? 0}</div>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-900/20">
                <div className="text-xs text-amber-700">Failed</div>
                <div className="mt-1 text-xl font-bold text-amber-700">{sendResult.failed ?? 0}</div>
              </div>
            </div>
            <button type="button" onClick={() => setSendResult(null)} className="btn-primary w-full">
              Newsletter Sent
            </button>
          </div>
        )}
      </Modal>

      <Modal open={!!viewItem} onClose={() => setViewItem(null)} title="Subscriber" size="md">
        {viewItem && (
          <div className="space-y-3 text-sm">
            <div>
              <div className="text-xs uppercase text-gray-400">Email</div>
              <div className="font-semibold text-gray-900 dark:text-white break-all">{viewItem.email}</div>
            </div>
            <div>
              <div className="text-xs uppercase text-gray-400">Status</div>
              <span className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[viewItem.status] || STATUS_STYLES.pending_verification}`}>
                {formatStatus(viewItem.status)}
              </span>
            </div>
            <div>
              <div className="text-xs uppercase text-gray-400">Subscribed</div>
              <div>{formatDate(viewItem.subscribedAt || viewItem.createdAt)}</div>
            </div>
            {viewItem.unsubscribedAt && (
              <div>
                <div className="text-xs uppercase text-gray-400">Unsubscribed</div>
                <div>{formatDate(viewItem.unsubscribedAt)}</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!unsubscribeId}
        onClose={() => setUnsubscribeId(null)}
        onConfirm={() => unsubscribeMutation.mutate(unsubscribeId)}
        title="Unsubscribe subscriber?"
        message="They will no longer receive future newsletters. The record will be kept."
        confirmLabel="Unsubscribe"
        loadingLabel="Unsubscribing…"
        loading={unsubscribeMutation.isPending}
        danger={false}
      />

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete subscriber?"
        message="This will permanently remove the subscriber from the newsletter list."
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
