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
import ShortDescriptionField from './ShortDescriptionField';
import {
  SHORT_DESCRIPTION_MAX_WORDS,
  countWords,
  normalizeDescription,
  normalizeShortDescription,
} from '../../utils/textFormat';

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
  heading: '',
  short_description: '',
  description: '',
  icon: 'FaCode',
  image: '',
  banner_image: '',
  main_category_mode: 'existing',
  category_id: '',
  new_main_category_name: '',
  new_main_category_description: '',
  key_benefits: '',
  features: '',
  technologies: '',
  industries: [],
  development_process: [],
  why_choose_us: [],
  is_featured: false,
  status: 'active',
  display_order: 0,
};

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
  serviceCategories = [],
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [section, setSection] = useState('basics');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY_FORM, ...(initialForm || {}) });
    setSection('basics');
    setErrors({});
  }, [open, initialForm, editItem]);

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

  const completion = useMemo(() => {
    const hasCategory =
      form.main_category_mode === 'new'
        ? Boolean(form.new_main_category_name?.trim())
        : Boolean(form.category_id);
    const checks = [
      hasCategory,
      Boolean(form.title?.trim()),
      Boolean(form.short_description?.trim() || form.description?.trim()),
      Boolean(form.features || form.technologies || form.key_benefits),
      Boolean(form.image || form.banner_image || form.icon),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [form]);

  const validateBasics = (next) => {
    if (!String(form.title || '').trim()) {
      next.title = 'Title is required';
    }
    if (!editItem) {
      if (form.main_category_mode === 'existing' && !form.category_id) {
        next.category_id = 'Select a main category or switch to Create new';
      }
      if (form.main_category_mode === 'new' && !String(form.new_main_category_name || '').trim()) {
        next.new_main_category_name = 'Enter a name for the new main category';
      }
    }
  };

  const validateContent = (next) => {
    const desc = normalizeDescription(form.description || form.short_description || '');
    if (desc.length < 10) next.description = 'Add a description (at least 10 characters)';
    if (countWords(form.short_description) > SHORT_DESCRIPTION_MAX_WORDS) {
      next.short_description = `Short description must be at most ${SHORT_DESCRIPTION_MAX_WORDS} words`;
    }
  };

  const validate = () => {
    const next = {};
    validateBasics(next);
    validateContent(next);
    setErrors(next);
    if (Object.keys(next).length) {
      if (next.category_id || next.new_main_category_name || next.title) setSection('basics');
      else setSection('content');
      return false;
    }
    return true;
  };

  const sectionIndex = SECTIONS.findIndex((s) => s.id === section);
  const isLastSection = sectionIndex === SECTIONS.length - 1;
  const nextSection = SECTIONS[sectionIndex + 1];

  const handleContinue = () => {
    const next = {};
    if (section === 'basics') validateBasics(next);
    else if (section === 'content') validateContent(next);
    setErrors(next);
    if (Object.keys(next).length) return;
    if (nextSection) setSection(nextSection.id);
  };

  const handleBack = () => {
    if (sectionIndex > 0) setSection(SECTIONS[sectionIndex - 1].id);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      short_description: normalizeShortDescription(form.short_description),
      description: normalizeDescription(form.description),
      is_featured: form.is_featured ? 1 : 0,
      display_order: Number(form.display_order) || 0,
    });
  };

  const handleSaveDraft = () => {
    if (!validate()) return;
    onSubmit({
      ...form,
      short_description: normalizeShortDescription(form.short_description),
      description: normalizeDescription(form.description),
      is_featured: form.is_featured ? 1 : 0,
      display_order: Number(form.display_order) || 0,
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
                description="Start with the main category, then add the service name and summary."
              >
                <div>
                  <FieldLabel required={!editItem}>Main category</FieldLabel>
                  <div className="mb-2 inline-flex rounded-xl bg-slate-100 p-1 dark:bg-gray-900/60">
                    <button
                      type="button"
                      onClick={() => setField('main_category_mode', 'existing')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        form.main_category_mode !== 'new'
                          ? 'bg-white text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-300'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Select existing
                    </button>
                    <button
                      type="button"
                      onClick={() => setField('main_category_mode', 'new')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        form.main_category_mode === 'new'
                          ? 'bg-white text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-300'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Create new
                    </button>
                  </div>

                  {form.main_category_mode === 'new' ? (
                    <div className="space-y-3">
                      <div>
                        <input
                          id="svc-new-main-category"
                          className={`input-field ${errors.new_main_category_name ? '!border-rose-400' : ''}`}
                          value={form.new_main_category_name}
                          onChange={(e) => setField('new_main_category_name', e.target.value)}
                          placeholder="e.g. Web Development"
                          autoFocus={!editItem}
                        />
                        {errors.new_main_category_name && (
                          <p className="mt-1 text-xs text-rose-500">{errors.new_main_category_name}</p>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        className="input-field resize-y"
                        value={form.new_main_category_description}
                        onChange={(e) => setField('new_main_category_description', e.target.value)}
                        placeholder="Optional description for the new main category"
                      />
                    </div>
                  ) : (
                    <div>
                      <select
                        id="svc-category"
                        className={`input-field ${errors.category_id ? '!border-rose-400' : ''}`}
                        value={form.category_id || ''}
                        onChange={(e) => setField('category_id', e.target.value)}
                        autoFocus={!editItem}
                      >
                        <option value="">Select main category</option>
                        {serviceCategories.map((cat) => {
                          const hidden =
                            cat.isActive === false ||
                            cat.is_active === false ||
                            cat.status === 'inactive';
                          return (
                            <option key={cat.id} value={String(cat.id)}>
                              {cat.name}
                              {hidden ? ' (hidden)' : ''}
                            </option>
                          );
                        })}
                      </select>
                      {errors.category_id && (
                        <p className="mt-1 text-xs text-rose-500">{errors.category_id}</p>
                      )}
                    </div>
                  )}
                  <p className="mt-1.5 text-xs text-gray-500">
                    Top-level grouping shown in the Services nav and on /services.
                  </p>
                </div>

                <div>
                  <FieldLabel required htmlFor="svc-title">
                    Service title
                  </FieldLabel>
                  <input
                    id="svc-title"
                    className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
                    value={form.title}
                    onChange={(e) => setField('title', e.target.value)}
                    placeholder="e.g. Web Development"
                    autoFocus={!editItem}
                  />
                  {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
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

                <ShortDescriptionField
                  id="svc-short"
                  value={form.short_description}
                  onChange={(v) => setField('short_description', v)}
                  error={errors.short_description}
                  placeholder="One or two sentences for cards and the mega menu."
                />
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
                    onBlur={() =>
                      setField('description', normalizeDescription(form.description))
                    }
                    placeholder="Describe the service, delivery approach, and outcomes…"
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs text-rose-500">{errors.description}</p>
                  )}
                </div>
              </SectionCard>

              <SectionCard title="Offerings" description="Shown as featured items in the mega menu and service page.">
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

              <SectionCard
                title="Industries We Serve"
                description="Add industries displayed in the 'Industries We Serve' section on this service's detail page."
              >
                <div className="space-y-3">
                  {(Array.isArray(form.industries) ? form.industries : []).map((ind, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-gray-50/70 p-3 sm:flex-row sm:items-start dark:border-gray-700 dark:bg-gray-900/40"
                    >
                      <input
                        type="text"
                        className="input-field sm:w-1/3"
                        placeholder="Industry name (e.g. Healthcare)"
                        value={ind.title || ''}
                        onChange={(e) => {
                          const next = [...(form.industries || [])];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setField('industries', next);
                        }}
                      />
                      <input
                        type="text"
                        className="input-field flex-1"
                        placeholder="Short description (optional)"
                        value={ind.description || ''}
                        onChange={(e) => {
                          const next = [...(form.industries || [])];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setField('industries', next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (form.industries || []).filter((_, i) => i !== idx);
                          setField('industries', next);
                        }}
                        className="self-end rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 sm:self-center dark:hover:bg-rose-950/30"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setField('industries', [
                      ...(Array.isArray(form.industries) ? form.industries : []),
                      { title: '', description: '' },
                    ])
                  }
                  className="rounded-lg border border-dashed border-gray-300 px-3.5 py-2 text-xs font-semibold text-primary-700 hover:border-primary-500 hover:bg-primary-50/50 dark:border-gray-600 dark:text-blue-300 dark:hover:bg-gray-800"
                >
                  + Add Industry
                </button>
              </SectionCard>

              <SectionCard
                title="Development Process"
                description="Step-by-step delivery workflow shown on this service's detail page."
              >
                <div className="space-y-3">
                  {(Array.isArray(form.development_process) ? form.development_process : []).map((step, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-gray-50/70 p-3 sm:flex-row sm:items-start dark:border-gray-700 dark:bg-gray-900/40"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0c2e8a] text-xs font-bold text-white">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <input
                        type="text"
                        className="input-field sm:w-1/3"
                        placeholder="Step title (e.g. Discovery & Planning)"
                        value={step.title || ''}
                        onChange={(e) => {
                          const next = [...(form.development_process || [])];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setField('development_process', next);
                        }}
                      />
                      <input
                        type="text"
                        className="input-field flex-1"
                        placeholder="Step description"
                        value={step.description || ''}
                        onChange={(e) => {
                          const next = [...(form.development_process || [])];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setField('development_process', next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (form.development_process || []).filter((_, i) => i !== idx);
                          setField('development_process', next);
                        }}
                        className="self-end rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 sm:self-center dark:hover:bg-rose-950/30"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setField('development_process', [
                      ...(Array.isArray(form.development_process) ? form.development_process : []),
                      { title: '', description: '' },
                    ])
                  }
                  className="rounded-lg border border-dashed border-gray-300 px-3.5 py-2 text-xs font-semibold text-primary-700 hover:border-primary-500 hover:bg-primary-50/50 dark:border-gray-600 dark:text-blue-300 dark:hover:bg-gray-800"
                >
                  + Add Process Step
                </button>
              </SectionCard>

              <SectionCard
                title="Why Choose Us"
                description="Key reasons clients choose AppZ Makers for this specific service."
              >
                <div className="space-y-3">
                  {(Array.isArray(form.why_choose_us) ? form.why_choose_us : []).map((point, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-2 rounded-xl border border-gray-200 bg-gray-50/70 p-3 sm:flex-row sm:items-start dark:border-gray-700 dark:bg-gray-900/40"
                    >
                      <input
                        type="text"
                        className="input-field sm:w-1/3"
                        placeholder="Title (e.g. Dedicated Engineers)"
                        value={point.title || ''}
                        onChange={(e) => {
                          const next = [...(form.why_choose_us || [])];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setField('why_choose_us', next);
                        }}
                      />
                      <input
                        type="text"
                        className="input-field flex-1"
                        placeholder="Short description (optional)"
                        value={point.description || ''}
                        onChange={(e) => {
                          const next = [...(form.why_choose_us || [])];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setField('why_choose_us', next);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (form.why_choose_us || []).filter((_, i) => i !== idx);
                          setField('why_choose_us', next);
                        }}
                        className="self-end rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 sm:self-center dark:hover:bg-rose-950/30"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setField('why_choose_us', [
                      ...(Array.isArray(form.why_choose_us) ? form.why_choose_us : []),
                      { title: '', description: '' },
                    ])
                  }
                  className="rounded-lg border border-dashed border-gray-300 px-3.5 py-2 text-xs font-semibold text-primary-700 hover:border-primary-500 hover:bg-primary-50/50 dark:border-gray-600 dark:text-blue-300 dark:hover:bg-gray-800"
                >
                  + Add Point
                </button>
              </SectionCard>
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

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-100 bg-white px-4 py-4 sm:px-6 dark:border-gray-700 dark:bg-gray-800">
          {sectionIndex > 0 && (
            <button type="button" onClick={handleBack} className="btn-outline !py-2.5 !px-4 text-sm">
              Back
            </button>
          )}

          {(isEdit || isLastSection) && (
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={isPending}
              className="btn-outline !py-2.5 !px-4 text-sm"
            >
              {isPending ? 'Saving…' : 'Save draft'}
            </button>
          )}

          {isEdit || isLastSection ? (
            <button
              type="submit"
              disabled={isPending}
              className="btn-primary !py-2.5 !px-6 text-sm sm:min-w-[180px]"
            >
              {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create service'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleContinue}
              className="btn-primary !py-2.5 !px-6 text-sm sm:min-w-[180px]"
            >
              Continue to {nextSection?.label}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
