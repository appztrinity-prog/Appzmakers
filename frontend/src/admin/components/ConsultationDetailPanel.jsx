import {
  FaCalendarAlt,
  FaClock,
  FaEnvelope,
  FaGlobe,
  FaLink,
  FaPhone,
  FaBuilding,
  FaUser,
  FaUserTie,
  FaSync,
  FaWhatsapp,
  FaTrash,
} from 'react-icons/fa';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  assigned: 'bg-blue-50 text-blue-800 border-blue-200',
  confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rescheduled: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  completed: 'bg-slate-100 text-slate-700 border-slate-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  no_show: 'bg-orange-50 text-orange-800 border-orange-200',
};

const CALENDAR_STYLES = {
  synced: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed: 'bg-amber-50 text-amber-700 border-amber-200',
  pending: 'bg-slate-50 text-slate-600 border-slate-200',
  skipped: 'bg-slate-50 text-slate-500 border-slate-200',
};

function formatLabel(value) {
  if (!value) return '—';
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
  if (!value && value !== 0) {
    return (
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</div>
        <div className="mt-1 text-sm text-gray-400">—</div>
      </div>
    );
  }

  return (
    <div className="min-w-0">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">{label}</div>
      <div className="mt-1 flex items-start gap-2 text-sm text-gray-800 dark:text-gray-100">
        {Icon ? <Icon className="mt-0.5 shrink-0 text-primary-600" /> : null}
        {href ? (
          <a href={href} target="_blank" rel="noreferrer" className="break-all text-primary-700 hover:underline">
            {value}
          </a>
        ) : (
          <span className="break-words">{value}</span>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 dark:border-gray-700 dark:bg-gray-900/40">
      <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        {title}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function ConsultationDetailPanel({
  booking,
  loading,
  syncing,
  statusUpdating,
  onSyncCalendar,
  onStatusChange,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-700" />
        ))}
      </div>
    );
  }

  if (!booking) {
    return <p className="py-8 text-center text-sm text-gray-400">Booking details unavailable.</p>;
  }

  const status = booking.status || 'pending';
  const calendarStatus =
    booking.calendar_sync_status ||
    (booking.google_calendar_event_id ? 'synced' : 'pending');
  const statusOptions = [
    'pending',
    'assigned',
    'confirmed',
    'rescheduled',
    'completed',
    'cancelled',
    'no_show',
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="font-mono text-sm font-semibold text-primary-700">
            {booking.booking_number || `Booking #${booking.id}`}
          </div>
          <h3 className="mt-1 text-xl font-bold text-gray-900 dark:text-white">
            {booking.fullName || booking.name}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Submitted {formatDate(booking.created_at || booking.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
              STATUS_STYLES[status] || STATUS_STYLES.pending
            }`}
          >
            {formatLabel(status)}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
              CALENDAR_STYLES[calendarStatus] || CALENDAR_STYLES.pending
            }`}
          >
            Calendar: {formatLabel(calendarStatus)}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-gray-400" htmlFor="consultation-status">
            Update status
          </label>
          <select
            id="consultation-status"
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
        <div className="flex flex-wrap gap-2">
          {calendarStatus !== 'synced' && (
            <button
              type="button"
              onClick={onSyncCalendar}
              disabled={syncing}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
            >
              <FaSync className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Syncing…' : 'Sync to Google Calendar'}
            </button>
          )}
          {booking.whatsappUrl && (
            <a
              href={booking.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <FaWhatsapp /> WhatsApp
            </a>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <FaTrash /> Delete
            </button>
          )}
        </div>
      </div>

      <Section title="Contact">
        <DetailItem icon={FaUser} label="Full name" value={booking.fullName || booking.name} />
        <DetailItem icon={FaEnvelope} label="Email" value={booking.email} href={booking.email ? `mailto:${booking.email}` : undefined} />
        <DetailItem icon={FaPhone} label="Phone" value={booking.phone} href={booking.phone ? `tel:${booking.phone}` : undefined} />
        <DetailItem icon={FaBuilding} label="Company" value={booking.companyName} />
      </Section>

      <Section title="Schedule">
        <DetailItem icon={FaCalendarAlt} label="Preferred date" value={booking.preferredDate} />
        <DetailItem icon={FaClock} label="Preferred time" value={booking.preferredTime} />
        <DetailItem icon={FaGlobe} label="Timezone" value={booking.customerTimezone} />
        <DetailItem label="Duration" value={booking.meetingDuration ? `${booking.meetingDuration} min` : null} />
        <DetailItem label="Language" value={booking.preferredLanguage} />
        <DetailItem label="Meeting platform" value={formatLabel(booking.meetingPlatform)} />
      </Section>

      <Section title="Assignment">
        <DetailItem icon={FaGlobe} label="Country" value={booking.country_name || booking.country?.countryName} />
        <DetailItem icon={FaUserTie} label="Consultant" value={booking.manager_name || booking.manager?.managerName} />
        <DetailItem icon={FaEnvelope} label="Consultant email" value={booking.manager_email || booking.manager?.email} />
      </Section>

      {(booking.projectDescription || booking.additionalNotes || booking.adminRemarks) && (
        <section className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 dark:border-gray-700 dark:bg-gray-900/40">
          <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Notes
          </h3>
          <div className="space-y-4">
            {booking.projectDescription && (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Project description</div>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-gray-800 dark:text-gray-100">
                  {booking.projectDescription}
                </p>
              </div>
            )}
            {booking.additionalNotes && (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Additional notes</div>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-gray-800 dark:text-gray-100">
                  {booking.additionalNotes}
                </p>
              </div>
            )}
            {booking.adminRemarks && (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Admin remarks</div>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-gray-800 dark:text-gray-100">
                  {booking.adminRemarks}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      <Section title="Meeting & calendar">
        <DetailItem
          icon={FaLink}
          label="Meeting link"
          value={booking.meetingLink || null}
          href={booking.meetingLink || undefined}
        />
        <DetailItem
          icon={FaLink}
          label="Google Calendar event"
          value={booking.google_calendar_event_link || null}
          href={booking.google_calendar_event_link || undefined}
        />
        <DetailItem label="Customer email sent" value={booking.emailSent ? 'Yes' : 'No'} />
        <DetailItem label="Consultant email sent" value={booking.managerEmailSent ? 'Yes' : 'No'} />
        {booking.calendar_sync_error && (
          <div className="sm:col-span-2">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Calendar sync error</div>
            <p className="mt-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              {booking.calendar_sync_error}
            </p>
          </div>
        )}
      </Section>
    </div>
  );
}

export { formatLabel, STATUS_STYLES, CALENDAR_STYLES };
