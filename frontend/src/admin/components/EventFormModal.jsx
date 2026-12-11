import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';
import CreatableSelect from './CreatableSelect';
import LocationAutocomplete from '../../components/ui/LocationAutocomplete';
import ShortDescriptionField from './ShortDescriptionField';
import { adminApi, publicApi } from '../../api/services';
import { COUNTRY_PHONE_OPTIONS } from '../../utils/countryOptions';
import {
  SHORT_DESCRIPTION_MAX_WORDS,
  countWords,
  normalizeDescription,
  normalizeShortDescription,
} from '../../utils/textFormat';

const TYPE_OPTIONS = [
  { value: 'workshop', label: 'Workshop' },
  { value: 'seminar', label: 'Seminar' },
  { value: 'conference', label: 'Conference' },
  { value: 'webinar', label: 'Webinar' },
  { value: 'training', label: 'Training' },
  { value: 'meetup', label: 'Meetup' },
  { value: 'launch', label: 'Launch' },
  { value: 'other', label: 'Other' },
];

const MODE_OPTIONS = [
  { value: 'offline', label: 'In person' },
  { value: 'online', label: 'Online' },
  { value: 'hybrid', label: 'Hybrid' },
];

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft', desc: 'Hidden on the website' },
  { value: 'published', label: 'Published', desc: 'Visible on /events' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'archived', label: 'Archived' },
];

function defaultStart() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(10, 0, 0, 0);
  return toLocalInput(d);
}

function defaultEnd() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(12, 0, 0, 0);
  return toLocalInput(d);
}

function defaultDeadline() {
  const d = new Date();
  d.setDate(d.getDate() + 6);
  d.setHours(18, 0, 0, 0);
  return toLocalInput(d);
}

export function toLocalInput(value) {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) {
    const s = String(value);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return s.slice(0, 16);
    return '';
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const EMPTY_FORM = {
  title: '',
  short_description: '',
  description: '',
  banner: '',
  event_type: 'webinar',
  mode: 'online',
  venue: '',
  city: '',
  country: '',
  meeting_link: '',
  startDate: defaultStart(),
  endDate: defaultEnd(),
  registrationDeadline: defaultDeadline(),
  capacity: 100,
  is_featured: false,
  status: 'draft',
};

function FieldLabel({ children, required, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
      {children}
      {required && <span className="ml-0.5 text-rose-500">*</span>}
    </label>
  );
}

export default function EventFormModal({
  open,
  onClose,
  editItem,
  initialForm,
  onSubmit,
  isPending,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const queryClient = useQueryClient();

  const [customCountries, setCustomCountries] = useState(() => {
    try {
      const stored = localStorage.getItem('appz_custom_countries');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const { data: countriesRes } = useQuery({
    queryKey: ['admin-countries-list'],
    queryFn: () => publicApi.getCountries({ limit: 150 }),
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  const countryOptions = useMemo(() => {
    const map = new Map();

    // Standard country phone options as base
    (COUNTRY_PHONE_OPTIONS || []).forEach((c) => {
      if (c.name && c.name !== 'Other country') {
        const trimmed = c.name.trim();
        map.set(trimmed.toLowerCase(), {
          value: trimmed,
          label: trimmed,
          isDeletable: false,
        });
      }
    });

    // Database registered countries
    (countriesRes?.data || []).forEach((c) => {
      if (c.countryName && typeof c.countryName === 'string') {
        const trimmed = c.countryName.trim();
        const lower = trimmed.toLowerCase();
        const hasManagers = (c.managers && c.managers.length > 0) || (c.managerCount > 0);
        map.set(lower, {
          value: trimmed,
          label: trimmed,
          countryId: c.id,
          isDeletable: !hasManagers,
        });
      }
    });

    // Custom added countries from local storage
    customCountries.forEach((name) => {
      if (name && typeof name === 'string' && name.trim()) {
        const trimmed = name.trim();
        const lower = trimmed.toLowerCase();
        if (!map.has(lower)) {
          map.set(lower, {
            value: trimmed,
            label: trimmed,
            isDeletable: true,
          });
        }
      }
    });

    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [countriesRes, customCountries]);

  const handleSelectCountry = (val) => {
    setField('country', val);
    if (val && !customCountries.includes(val)) {
      const updated = [...customCountries, val];
      setCustomCountries(updated);
      try {
        localStorage.setItem('appz_custom_countries', JSON.stringify(updated));
      } catch (e) {
        /* ignore */
      }
    }
  };

  const handleEditCountry = async (opt, newName) => {
    if (!newName || !newName.trim()) return;
    const trimmed = newName.trim();
    const oldVal = opt.value;

    if (opt.countryId) {
      try {
        await adminApi.crud('countries').update(opt.countryId, { countryName: trimmed });
        queryClient.invalidateQueries({ queryKey: ['admin-countries-list'] });
      } catch (err) {
        console.error('Failed to update country in database:', err);
      }
    }

    const updated = customCountries.map((c) =>
      c.toLowerCase() === oldVal.toLowerCase() ? trimmed : c
    );
    if (!updated.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      updated.push(trimmed);
    }
    setCustomCountries(updated);
    try {
      localStorage.setItem('appz_custom_countries', JSON.stringify(updated));
    } catch (e) {
      /* ignore */
    }

    if (form.country && form.country.toLowerCase() === oldVal.toLowerCase()) {
      setField('country', trimmed);
    }
  };

  const handleDeleteCountry = async (opt) => {
    if (opt.countryId) {
      try {
        await adminApi.crud('countries').delete(opt.countryId);
        queryClient.invalidateQueries({ queryKey: ['admin-countries-list'] });
      } catch (err) {
        console.error('Failed to delete country from database:', err);
      }
    }
    const updated = customCountries.filter(
      (item) => item.toLowerCase() !== opt.value.toLowerCase()
    );
    setCustomCountries(updated);
    try {
      localStorage.setItem('appz_custom_countries', JSON.stringify(updated));
    } catch (e) {
      /* ignore */
    }
    if (form.country && form.country.toLowerCase() === opt.value.toLowerCase()) {
      setField('country', '');
    }
  };

  useEffect(() => {
    if (!open) return;
    setForm({
      ...EMPTY_FORM,
      startDate: defaultStart(),
      endDate: defaultEnd(),
      registrationDeadline: defaultDeadline(),
      ...(initialForm || {}),
    });
    setErrors({});
  }, [open, initialForm]);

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

  const needsVenue = form.mode === 'offline' || form.mode === 'hybrid';

  const validate = () => {
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    const desc = normalizeDescription(form.description || form.short_description || '');
    if (desc.length < 10) next.description = 'Description must be at least 10 characters';
    if (countWords(form.short_description) > SHORT_DESCRIPTION_MAX_WORDS) {
      next.short_description = `Short description must be at most ${SHORT_DESCRIPTION_MAX_WORDS} words`;
    }
    if (!form.startDate) next.startDate = 'Start date is required';
    if (!form.endDate) next.endDate = 'End date is required';
    if (!form.registrationDeadline) next.registrationDeadline = 'Registration deadline is required';
    if (form.startDate && form.endDate && new Date(form.endDate) < new Date(form.startDate)) {
      next.endDate = 'End must be after start';
    }
    if (form.registrationDeadline && form.endDate && new Date(form.registrationDeadline) > new Date(form.endDate)) {
      next.registrationDeadline = 'Deadline cannot be after the event ends';
    }
    if (needsVenue && !String(form.venue || '').trim()) next.venue = 'Venue is required for in-person / hybrid events';
    const cap = Number(form.capacity);
    if (!cap || cap < 1) next.capacity = 'Capacity must be at least 1';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      short_description: normalizeShortDescription(form.short_description),
      description: normalizeDescription(form.description || form.short_description || ''),
      capacity: Number(form.capacity) || 100,
      is_featured: form.is_featured ? 1 : 0,
    });
  };

  const handleSaveDraft = () => {
    if (!validate()) return;
    onSubmit({
      ...form,
      short_description: normalizeShortDescription(form.short_description),
      description: normalizeDescription(form.description || form.short_description || ''),
      capacity: Number(form.capacity) || 100,
      is_featured: form.is_featured ? 1 : 0,
      status: 'draft',
    });
  };

  const isEdit = Boolean(editItem);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      flush
      closeOnBackdrop={false}
      title={isEdit ? 'Edit event' : 'New event'}
      subtitle="Published upcoming events appear on the public Events page and homepage."
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Details</h3>
            <div className="space-y-4">
              <div>
                <FieldLabel required htmlFor="evt-title">Title</FieldLabel>
                <input
                  id="evt-title"
                  className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="e.g. Databricks Summit Workshop"
                  autoFocus
                />
                {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
              </div>
              <ShortDescriptionField
                id="evt-short"
                value={form.short_description || ''}
                onChange={(v) => setField('short_description', v)}
                error={errors.short_description}
                placeholder="One-line summary for event cards"
                rows={2}
              />
              <div>
                <FieldLabel required htmlFor="evt-desc">Full description</FieldLabel>
                <textarea
                  id="evt-desc"
                  className={`input-field ${errors.description ? '!border-rose-400' : ''}`}
                  rows={6}
                  value={form.description || ''}
                  onChange={(e) => setField('description', e.target.value)}
                  onBlur={() =>
                    setField('description', normalizeDescription(form.description))
                  }
                  placeholder="Agenda, who should attend, and what attendees will learn (min 10 characters)"
                />
                {errors.description && <p className="mt-1 text-xs text-rose-500">{errors.description}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Schedule & capacity</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel required htmlFor="evt-start">Starts</FieldLabel>
                <input
                  id="evt-start"
                  type="datetime-local"
                  className={`input-field ${errors.startDate ? '!border-rose-400' : ''}`}
                  value={form.startDate || ''}
                  onChange={(e) => setField('startDate', e.target.value)}
                />
                {errors.startDate && <p className="mt-1 text-xs text-rose-500">{errors.startDate}</p>}
              </div>
              <div>
                <FieldLabel required htmlFor="evt-end">Ends</FieldLabel>
                <input
                  id="evt-end"
                  type="datetime-local"
                  className={`input-field ${errors.endDate ? '!border-rose-400' : ''}`}
                  value={form.endDate || ''}
                  onChange={(e) => setField('endDate', e.target.value)}
                />
                {errors.endDate && <p className="mt-1 text-xs text-rose-500">{errors.endDate}</p>}
              </div>
              <div>
                <FieldLabel required htmlFor="evt-deadline">Registration deadline</FieldLabel>
                <input
                  id="evt-deadline"
                  type="datetime-local"
                  className={`input-field ${errors.registrationDeadline ? '!border-rose-400' : ''}`}
                  value={form.registrationDeadline || ''}
                  onChange={(e) => setField('registrationDeadline', e.target.value)}
                />
                {errors.registrationDeadline && <p className="mt-1 text-xs text-rose-500">{errors.registrationDeadline}</p>}
              </div>
              <div>
                <FieldLabel required htmlFor="evt-cap">Capacity</FieldLabel>
                <input
                  id="evt-cap"
                  type="number"
                  min={1}
                  className={`input-field ${errors.capacity ? '!border-rose-400' : ''}`}
                  value={form.capacity ?? 100}
                  onChange={(e) => setField('capacity', e.target.value)}
                />
                {errors.capacity && <p className="mt-1 text-xs text-rose-500">{errors.capacity}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Format & location</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="evt-type">Type</FieldLabel>
                <select
                  id="evt-type"
                  className="input-field"
                  value={form.event_type || 'webinar'}
                  onChange={(e) => setField('event_type', e.target.value)}
                >
                  {TYPE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel htmlFor="evt-mode">Mode</FieldLabel>
                <select
                  id="evt-mode"
                  className="input-field"
                  value={form.mode || 'online'}
                  onChange={(e) => setField('mode', e.target.value)}
                >
                  {MODE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel required={needsVenue} htmlFor="evt-venue">Venue / Location</FieldLabel>
                <LocationAutocomplete
                  id="evt-venue"
                  value={form.venue || ''}
                  onChange={(val) => setField('venue', val)}
                  placeholder={needsVenue ? 'Search for venue or location...' : 'Search for location (optional)'}
                  required={needsVenue}
                  error={errors.venue}
                />
              </div>
              <div>
                <FieldLabel htmlFor="evt-city">City</FieldLabel>
                <input
                  id="evt-city"
                  className="input-field"
                  value={form.city || ''}
                  onChange={(e) => setField('city', e.target.value)}
                />
              </div>
              <div>
                <CreatableSelect
                  id="evt-country"
                  label="Country"
                  value={form.country || ''}
                  onChange={handleSelectCountry}
                  options={countryOptions}
                  onEditOption={handleEditCountry}
                  onDeleteOption={handleDeleteCountry}
                  placeholder="Select or type country..."
                  newOptionPrompt="Add new country"
                />
              </div>
              <div>
                <FieldLabel htmlFor="evt-link">Meeting link</FieldLabel>
                <input
                  id="evt-link"
                  className="input-field"
                  value={form.meeting_link || ''}
                  onChange={(e) => setField('meeting_link', e.target.value)}
                  placeholder="https://…"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Visibility</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="evt-status">Status</FieldLabel>
                <select
                  id="evt-status"
                  className="input-field"
                  value={form.status || 'draft'}
                  onChange={(e) => setField('status', e.target.value)}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}{o.desc ? ` — ${o.desc}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <label className="mt-7 flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.is_featured}
                  onChange={(e) => setField('is_featured', e.target.checked)}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Featured on homepage</span>
              </label>
            </div>
            <div className="mt-4">
              <ImageUploadField
                label="Cover / banner"
                value={form.banner}
                onChange={(v) => setField('banner', v)}
                folder="events"
              />
            </div>
          </section>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:px-6 dark:border-gray-700">
          <button type="button" onClick={handleSaveDraft} disabled={isPending} className="btn-outline flex-1">
            {isPending ? 'Saving…' : 'Save draft'}
          </button>
          <button type="submit" disabled={isPending} className="btn-primary flex-1">
            {isPending ? 'Saving…' : isEdit ? 'Update event' : 'Create event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
