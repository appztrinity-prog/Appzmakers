import {
  FaBuilding,
  FaEnvelope,
  FaPhone,
  FaUser,
} from 'react-icons/fa';

const STATUS_STYLES = {
  new: 'bg-sky-50 text-sky-800 border-sky-200',
  open: 'bg-blue-50 text-blue-800 border-blue-200',
  in_progress: 'bg-amber-50 text-amber-800 border-amber-200',
  waiting_for_customer: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  closed: 'bg-slate-100 text-slate-700 border-slate-200',
  archived: 'bg-slate-50 text-slate-500 border-slate-200',
};

function formatLabel(value) {
  if (!value && value !== 0) return '—';
  return String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(value) {
  if (!value) return '—';
  try {
    return new Date(value).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return String(value);
  }
}

function DetailItem({ icon: Icon, label, value, href }) {
  const empty = value === null || value === undefined || value === '';

  return (
    <div className="min-w-0">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</div>
      <div
        className={`mt-1 flex items-start gap-2 text-sm ${
          empty ? 'text-gray-400' : 'text-gray-800 dark:text-gray-100'
        }`}
      >
        {Icon ? <Icon className="mt-0.5 shrink-0 text-primary-600" /> : null}
        {empty ? (
          <span>—</span>
        ) : href ? (
          <a href={href} className="break-all text-primary-700 hover:underline">
            {value}
          </a>
        ) : (
          <span className="break-words">{value}</span>
        )}
      </div>
    </div>
  );
}

export { STATUS_STYLES, formatLabel };

export default function EnquiryDetailPanel({
  enquiry,
  loading,
  statusUpdating,
  statusOptions = [],
  onStatusChange,
}) {
  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-700" />
        ))}
      </div>
    );
  }

  if (!enquiry) {
    return <p className="py-8 text-center text-sm text-gray-400">Enquiry details unavailable.</p>;
  }

  const fullName = enquiry.name || enquiry.fullName || enquiry.full_name || '';
  const companyName =
    enquiry.company_name || enquiry.companyName || enquiry.business_name || '';
  const status = enquiry.status || 'new';
  const phoneHref = enquiry.phone
    ? `tel:${String(enquiry.phone).replace(/[^\d+]/g, '')}`
    : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {fullName || 'Unnamed contact'}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Received {formatDate(enquiry.created_at || enquiry.createdAt)}
          </p>
        </div>
        <span
          className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-semibold ${
            STATUS_STYLES[status] || STATUS_STYLES.new
          }`}
        >
          {formatLabel(status)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-100 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <label
          className="text-xs font-semibold uppercase tracking-wide text-gray-400"
          htmlFor="enquiry-status"
        >
          Update status
        </label>
        <select
          id="enquiry-status"
          className="input-field !w-auto !py-1.5 text-sm"
          value={status}
          disabled={statusUpdating}
          onChange={(e) => onStatusChange?.(e.target.value)}
        >
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {formatLabel(s)}
            </option>
          ))}
        </select>
      </div>

      <section className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 dark:border-gray-700 dark:bg-gray-900/40">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Contact Us form details
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <DetailItem icon={FaUser} label="Your name" value={fullName} />
          <DetailItem icon={FaBuilding} label="Company name" value={companyName} />
          <DetailItem
            icon={FaEnvelope}
            label="Your email"
            value={enquiry.email}
            href={enquiry.email ? `mailto:${enquiry.email}` : undefined}
          />
          <DetailItem
            icon={FaPhone}
            label="Phone number"
            value={enquiry.phone}
            href={phoneHref}
          />
          <div className="sm:col-span-2">
            <DetailItem label="Subject" value={enquiry.subject} />
          </div>
          <div className="sm:col-span-2">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
              Tell us about your project
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-800 dark:text-gray-100">
              {enquiry.message || '—'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
