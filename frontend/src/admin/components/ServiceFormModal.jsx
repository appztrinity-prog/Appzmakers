import { useEffect, useMemo, useState } from 'react';
import {
  FaCheck,
  FaCloud,
  FaCode,
  FaGlobe,
  FaMobileAlt,
  FaPaintBrush,
  FaRobot,
  FaShieldAlt,
} from 'react-icons/fa';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';
import TagInput from './TagInput';

const SECTIONS = [
  { id: 'basics', label: 'Basics', hint: 'Name & summary' },
  { id: 'content', label: 'Content', hint: 'What you offer' },
  { id: 'media', label: 'Media', hint: 'Images & icon' },
  { id: 'publish', label: 'Publish', hint: 'Visibility' },
];

const ICON_PRESETS = [
  { name: 'FaGlobe', Icon: FaGlobe },
  { name: 'FaCode', Icon: FaCode },
  { name: 'FaMobileAlt', Icon: FaMobileAlt },
  { name: 'FaPaintBrush', Icon: FaPaintBrush },
  { name: 'FaCloud', Icon: FaCloud },
  { name: 'FaRobot', Icon: FaRobot },
  { name: 'FaShieldAlt', Icon: FaShieldAlt },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', desc: 'Visible on the website' },
  { value: 'draft', label: 'Draft', desc: 'Hidden until ready' },
  { value: 'inactive', label: 'Inactive', desc: 'Temporarily off' },
];

const EMPTY_FORM = {
  title: '',
  slug: '',
  heading: '',
  short_description: '',
  description: '',
  icon: 'FaCode',
  image: '',
  banner_image: '',
  key_benefits: '',
  features: '',
  technologies: '',
  ideal_for: '',
  business_benefits: '',
  related_services: '',
  starting_price: '',
  is_featured: false,
  status: 'active',
  display_order: 0,
};

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function FieldLabel({ children, required, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
      {children}
      {required && <span className="ml-0.5 text-rose-500">*</span>}
    </label>
  );
}

function SectionCard({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
      <div className="mb-4 border-b border-gray-100 pb-3 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h3>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{description}</p>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export default function ServiceFormModal({
  open,
  onClose,
  editItem,
  initialForm,
  onSubmit,
  isPending,
  existingServices = [],
  onSelectExisting,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [section, setSection] = useState('basics');
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState({});
  /** 'existing' = pick from list, 'new' = type a new title */
  const [titleMode, setTitleMode] = useState('new');

  const serviceOptions = useMemo(() => {
    return (existingServices || [])
      .filter((s) => s?.id != null && s?.title)
      .slice()
      .sort((a, b) => String(a.title).localeCompare(String(b.title)));
  }, [existingServices]);

  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY_FORM, ...(initialForm || {}) });
    setSection('basics');
    setSlugTouched(Boolean(initialForm?.slug));
    setErrors({});
    setTitleMode(editItem ? 'new' : 'existing');
  }, [open, initialForm, editItem]);

  const effectiveTitleMode =
    !editItem && titleMode === 'existing' && !serviceOptions.length ? 'new' : titleMode;

  const setField = (name, value) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'title' && !slugTouched) {
        next.slug = slugify(value);
      }
      return next;
    });
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const switchTitleMode = (mode) => {
    setTitleMode(mode);
    if (mode === 'new' && !editItem) {
      setSlugTouched(false);
      setForm((prev) => ({ ...prev, title: '', slug: '' }));
    }
    if (errors.title) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.title;
        return next;
      });
    }
  };

  const handlePickExisting = (serviceId) => {
    if (!serviceId) return;
    const selected = serviceOptions.find((s) => String(s.id) === String(serviceId));
    if (!selected) return;
    if (typeof onSelectExisting === 'function') {
      onSelectExisting(selected);
      return;
    }
    setTitleMode('new');
    setSlugTouched(false);
    setForm((prev) => ({
      ...prev,
      title: selected.title,
      slug: slugify(selected.title),
    }));
  };

  const completion = useMemo(() => {
    const checks = [
      Boolean(form.title?.trim()),
      Boolean(form.short_description?.trim() || form.description?.trim()),
      Boolean(form.features || form.technologies || form.key_benefits),
      Boolean(form.image || form.banner_image || form.icon),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [form]);

  const validate = () => {
    const next = {};
    if (!editItem && effectiveTitleMode === 'existing') {
      next.title = 'Select an existing service, or switch to Add new';
    } else if (!String(form.title || '').trim()) {
      next.title = 'Title is required';
    }
    const desc = String(form.description || form.short_description || '').trim();
    if (desc.length < 10) next.description = 'Add a description (at least 10 characters)';
    setErrors(next);
    if (Object.keys(next).length) {
      if (next.title) setSection('basics');
      else setSection('content');
      return false;
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      slug: form.slug || slugify(form.title),
      is_featured: form.is_featured ? 1 : 0,
      display_order: Number(form.display_order) || 0,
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
      title={isEdit ? 'Edit service' : 'Add service'}
      subtitle={
        isEdit
          ? 'Update how this service appears across the site and mega menu.'
          : 'Create a service that shows on the website, mega menu, and related pages.'
      }
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        {/* Progress + section nav */}
        <div className="shrink-0 border-b border-gray-100 bg-slate-50/80 px-4 py-3 sm:px-6 dark:border-gray-700 dark:bg-gray-900/40">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Form completeness
            </p>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{completion}%</p>
          </div>
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${completion}%` }}
            />
          </div>
          <nav className="flex gap-1 overflow-x-auto pb-0.5">
            {SECTIONS.map((s) => {
              const active = section === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  className={`shrink-0 rounded-xl px-3 py-2 text-left transition ${
                    active
                      ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200 dark:bg-gray-800 dark:text-blue-300 dark:ring-gray-600'
                      : 'text-slate-500 hover:bg-white/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-gray-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span className="block text-sm font-semibold">{s.label}</span>
                  <span className="hidden text-[11px] opacity-70 sm:block">{s.hint}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {section === 'basics' && (
            <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
              <SectionCard
                title="Identity"
                description="The name and short summary visitors see first in navigation and listings."
              >
                <div>
                  <FieldLabel required htmlFor={titleMode === 'existing' ? 'svc-title-select' : 'svc-title'}>
                    Service title
                  </FieldLabel>

                  {!editItem && (
                    <div className="mb-2 inline-flex rounded-xl bg-slate-100 p-1 dark:bg-gray-900/60">
                      <button
                        type="button"
                        onClick={() => switchTitleMode('existing')}
                        disabled={!serviceOptions.length}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          effectiveTitleMode === 'existing'
                            ? 'bg-white text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-300'
                            : 'text-slate-500 hover:text-slate-800 disabled:opacity-40 dark:hover:text-slate-200'
                        }`}
                      >
                        Select existing
                      </button>
                      <button
                        type="button"
                        onClick={() => switchTitleMode('new')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          effectiveTitleMode === 'new'
                            ? 'bg-white text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-300'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        Add new
                      </button>
                    </div>
                  )}

                  {!editItem && effectiveTitleMode === 'existing' ? (
                    <>
                      <select
                        id="svc-title-select"
                        className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
                        value=""
                        onChange={(e) => handlePickExisting(e.target.value)}
                      >
                        <option value="">Choose a service…</option>
                        {serviceOptions.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                      <p className="mt-1.5 text-xs text-gray-500">
                        Pick an existing service to edit it, or switch to{' '}
                        <button
                          type="button"
                          className="font-semibold text-blue-600 hover:underline"
                          onClick={() => switchTitleMode('new')}
                        >
                          Add new
                        </button>
                        .
                      </p>
                    </>
                  ) : (
                    <>
                      <input
                        id="svc-title"
                        className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
                        value={form.title}
                        onChange={(e) => setField('title', e.target.value)}
                        placeholder="e.g. Web Development"
                        autoFocus={effectiveTitleMode === 'new' || Boolean(editItem)}
                      />
                      {!editItem && serviceOptions.length > 0 && (
                        <p className="mt-1.5 text-xs text-gray-500">
                          Creating a new service.{' '}
                          <button
                            type="button"
                            className="font-semibold text-blue-600 hover:underline"
                            onClick={() => switchTitleMode('existing')}
                          >
                            Select an existing one instead
                          </button>
                        </p>
                      )}
                    </>
                  )}
                  {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
                </div>

                <div>
                  <FieldLabel htmlFor="svc-slug">URL slug</FieldLabel>
                  <div className="flex overflow-hidden rounded-xl border border-gray-200 dark:border-gray-600">
                    <span className="hidden items-center bg-slate-50 px-3 text-xs text-slate-400 sm:inline-flex dark:bg-gray-900/50">
                      /services/
                    </span>
                    <input
                      id="svc-slug"
                      className="input-field !rounded-none !border-0 flex-1"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setField('slug', slugify(e.target.value));
                      }}
                      placeholder="web-development"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-gray-500">Auto-generated from the title. Edit anytime.</p>
                </div>

                <div>
                  <FieldLabel htmlFor="svc-heading">Page heading</FieldLabel>
                  <input
                    id="svc-heading"
                    className="input-field"
                    value={form.heading}
                    onChange={(e) => setField('heading', e.target.value)}
                    placeholder="e.g. Enterprise Web Development Services"
                  />
                </div>

                <div>
                  <FieldLabel htmlFor="svc-short">Short description</FieldLabel>
                  <textarea
                    id="svc-short"
                    rows={3}
                    className="input-field resize-y"
                    value={form.short_description}
                    onChange={(e) => setField('short_description', e.target.value)}
                    placeholder="One or two sentences for cards and the mega menu."
                    maxLength={500}
                  />
                  <p className="mt-1 text-right text-[11px] text-gray-400">
                    {(form.short_description || '').length}/500
                  </p>
                </div>
              </SectionCard>

              <SectionCard title="Live preview" description="How this may read in the Services menu.">
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 dark:border-slate-600 dark:bg-slate-900/40">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    Featured service
                  </p>
                  <h4 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                    {form.title?.trim() || 'Service title'}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500 line-clamp-4">
                    {form.short_description?.trim() ||
                      'Your short description will appear here for quick scanning.'}
                  </p>
                  <p className="mt-4 text-xs font-medium text-blue-600">
                    /services/{form.slug || 'service-slug'}
                  </p>
                </div>
              </SectionCard>
            </div>
          )}

          {section === 'content' && (
            <div className="space-y-4">
              <SectionCard
                title="Full description"
                description="Used on the service detail page. Aim for clear, benefit-led copy."
              >
                <div>
                  <FieldLabel required htmlFor="svc-desc">
                    Description
                  </FieldLabel>
                  <textarea
                    id="svc-desc"
                    rows={6}
                    className={`input-field resize-y ${errors.description ? '!border-rose-400' : ''}`}
                    value={form.description}
                    onChange={(e) => setField('description', e.target.value)}
                    placeholder="Describe the service, delivery approach, and outcomes…"
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs text-rose-500">{errors.description}</p>
                  )}
                </div>
              </SectionCard>

              <div className="grid gap-4 lg:grid-cols-2">
                <SectionCard title="Offerings" description="Shown as featured items in the mega menu.">
                  <TagInput
                    label="Features"
                    value={form.features}
                    onChange={(v) => setField('features', v)}
                    placeholder="Add a feature and press Enter"
                    hint="Examples: React Development, API Design, Performance Audits"
                  />
                  <TagInput
                    label="Technologies"
                    value={form.technologies}
                    onChange={(v) => setField('technologies', v)}
                    placeholder="Add a technology"
                    hint="Examples: Next.js, Node.js, AWS"
                  />
                  <TagInput
                    label="Key benefits"
                    value={form.key_benefits}
                    onChange={(v) => setField('key_benefits', v)}
                    placeholder="Add a benefit"
                  />
                </SectionCard>

                <SectionCard title="Business fit" description="Helps visitors self-qualify quickly.">
                  <TagInput
                    label="Ideal for"
                    value={form.ideal_for}
                    onChange={(v) => setField('ideal_for', v)}
                    placeholder="Add an audience segment"
                    hint="Examples: Startups, Enterprises, Healthcare"
                  />
                  <TagInput
                    label="Business benefits"
                    value={form.business_benefits}
                    onChange={(v) => setField('business_benefits', v)}
                    placeholder="Add a business outcome"
                  />
                  <TagInput
                    label="Related service slugs"
                    value={form.related_services}
                    onChange={(v) => setField('related_services', v)}
                    placeholder="e.g. ui-ux-design"
                    hint="Use existing service slugs to cross-link pages."
                  />
                  <div>
                    <FieldLabel htmlFor="svc-price">Starting price (optional)</FieldLabel>
                    <input
                      id="svc-price"
                      type="number"
                      min="0"
                      step="1"
                      className="input-field"
                      value={form.starting_price}
                      onChange={(e) => setField('starting_price', e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </SectionCard>
              </div>
            </div>
          )}

          {section === 'media' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard
                title="Visuals"
                description="Featured image appears in listings; banner is used on the detail hero."
              >
                <ImageUploadField
                  label="Featured image"
                  value={form.image}
                  onChange={(v) => setField('image', v)}
                  folder="services"
                  prefix="service"
                />
                <ImageUploadField
                  label="Banner / hero image"
                  value={form.banner_image}
                  onChange={(v) => setField('banner_image', v)}
                  folder="services"
                  prefix="service-banner"
                />
              </SectionCard>

              <SectionCard title="Icon" description="Used in menus and service cards. Pick a preset or type a react-icons name.">
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {ICON_PRESETS.map(({ name, Icon }) => {
                    const active = form.icon === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setField('icon', name)}
                        className={`flex aspect-square flex-col items-center justify-center rounded-xl border transition ${
                          active
                            ? 'border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-500/20 dark:bg-blue-950/40 dark:text-blue-300'
                            : 'border-gray-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50 dark:border-gray-600 dark:hover:bg-gray-700'
                        }`}
                        title={name}
                      >
                        <Icon className="text-lg" />
                      </button>
                    );
                  })}
                </div>
                <div>
                  <FieldLabel htmlFor="svc-icon">Icon name</FieldLabel>
                  <input
                    id="svc-icon"
                    className="input-field"
                    value={form.icon}
                    onChange={(e) => setField('icon', e.target.value)}
                    placeholder="FaCode"
                  />
                </div>
              </SectionCard>
            </div>
          )}

          {section === 'publish' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <SectionCard title="Visibility" description="Control where and how this service shows up.">
                <div className="space-y-2">
                  {STATUS_OPTIONS.map((opt) => {
                    const active = form.status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setField('status', opt.value)}
                        className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                          active
                            ? 'border-blue-500 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                            : 'border-gray-200 hover:bg-slate-50 dark:border-gray-600 dark:hover:bg-gray-700/50'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            active
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-gray-300 dark:border-gray-500'
                          }`}
                        >
                          {active && <FaCheck className="text-[10px]" />}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                            {opt.label}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{opt.desc}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-200 px-3.5 py-3 dark:border-gray-600">
                  <span>
                    <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                      Feature on homepage
                    </span>
                    <span className="text-xs text-gray-500">Highlight in Featured Services</span>
                  </span>
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={!!form.is_featured}
                    onChange={(e) => setField('is_featured', e.target.checked)}
                  />
                </label>
              </SectionCard>

              <SectionCard title="Ordering" description="Lower numbers appear first in lists and the mega menu.">
                <div>
                  <FieldLabel htmlFor="svc-order">Display order</FieldLabel>
                  <input
                    id="svc-order"
                    type="number"
                    min="0"
                    className="input-field"
                    value={form.display_order}
                    onChange={(e) => setField('display_order', e.target.value)}
                  />
                </div>
                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-900/50 dark:text-slate-300">
                  <p className="font-medium text-slate-800 dark:text-slate-100">Ready to publish?</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed">
                    <li>Active services appear in the public Services menu (up to 8, then View All).</li>
                    <li>Featured services can show on the homepage strip.</li>
                    <li>You can keep editing after save — nothing is locked.</li>
                  </ul>
                </div>
              </SectionCard>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-gray-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex gap-2">
            {section !== 'basics' && (
              <button
                type="button"
                className="btn-outline !py-2 !px-4 text-sm"
                onClick={() => {
                  const idx = SECTIONS.findIndex((s) => s.id === section);
                  setSection(SECTIONS[Math.max(0, idx - 1)].id);
                }}
              >
                Back
              </button>
            )}
            {section !== 'publish' && (
              <button
                type="button"
                className="btn-outline !py-2 !px-4 text-sm"
                onClick={() => {
                  const idx = SECTIONS.findIndex((s) => s.id === section);
                  setSection(SECTIONS[Math.min(SECTIONS.length - 1, idx + 1)].id);
                }}
              >
                Continue
              </button>
            )}
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button type="button" onClick={onClose} className="btn-outline !py-2 !px-4 text-sm">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="btn-primary !py-2 !px-5 text-sm">
              {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create service'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
