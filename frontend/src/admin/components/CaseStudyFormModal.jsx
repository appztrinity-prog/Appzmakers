import { useEffect, useState } from 'react';
import { FaCheck } from 'react-icons/fa';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';
import GalleryUploadField from './GalleryUploadField';
import TagInput from './TagInput';

const STATUS_OPTIONS = [
  { value: 'published', label: 'Published', desc: 'Visible on the website' },
  { value: 'draft', label: 'Draft', desc: 'Hidden until ready' },
  { value: 'archived', label: 'Archived', desc: 'Retained but not shown' },
];

const EMPTY_METRICS = [
  { value: '', label: '' },
  { value: '', label: '' },
  { value: '', label: '' },
];

const EMPTY_FORM = {
  title: '',
  slug: '',
  project_name: '',
  industry: '',
  service: '',
  country: '',
  duration: '',
  completion_date: '',
  team_size: '',
  short_description: '',
  challenge: '',
  solution: '',
  outcome: '',
  process: '',
  challenges_list: '',
  solutions_list: '',
  key_features: '',
  before_list: '',
  after_list: '',
  architecture: '',
  gallery_images: '',
  hero_image: '',
  thumbnail: '',
  client_logo: '',
  client_name: '',
  client_position: '',
  client_review: '',
  project_url: '',
  github_url: '',
  technology: '',
  is_featured: false,
  status: 'published',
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

function parseMetrics(source) {
  const fallback = EMPTY_METRICS.map((m) => ({ ...m }));
  if (!source) return fallback;
  try {
    const list = typeof source === 'string' ? JSON.parse(source) : source;
    if (!Array.isArray(list)) return fallback;
    list.slice(0, 3).forEach((m, idx) => {
      fallback[idx] = { value: m?.value || '', label: m?.label || '' };
    });
  } catch {
    /* keep fallback */
  }
  return fallback;
}

export default function CaseStudyFormModal({
  open,
  onClose,
  editItem,
  initialForm,
  onSubmit,
  isPending,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [metrics, setMetrics] = useState(EMPTY_METRICS);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    const next = { ...EMPTY_FORM, ...(initialForm || {}) };
    setForm(next);
    setMetrics(parseMetrics(initialForm?.business_metrics));
    setSlugTouched(Boolean(initialForm?.slug));
    setErrors({});
  }, [open, initialForm]);

  const setField = (name, value) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'title' && !slugTouched) next.slug = slugify(value);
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

  const setMetric = (idx, key, value) => {
    setMetrics((prev) => {
      const next = prev.map((m) => ({ ...m }));
      next[idx] = { ...next[idx], [key]: value };
      return next;
    });
  };

  const validate = () => {
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    if (!String(form.client_name || '').trim()) next.client_name = 'Client name is required';
    if (!String(form.industry || '').trim()) next.industry = 'Industry is required';
    const short = String(form.short_description || form.outcome || form.challenge || '').trim();
    if (short.length < 10) {
      next.short_description = 'Add a short description (at least 10 characters)';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const filteredMetrics = metrics.filter((m) => m.value || m.label);
    onSubmit({
      ...form,
      business_metrics: JSON.stringify(filteredMetrics),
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
      title={isEdit ? 'Edit case study' : 'Add case study'}
      subtitle="Project story, media, client details, and publish settings for the public case studies pages."
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Basics</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FieldLabel required htmlFor="cs-title">Title</FieldLabel>
                <input
                  id="cs-title"
                  className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="e.g. Scaling a FinTech Startup"
                  autoFocus
                />
                {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
              </div>

              <div className="sm:col-span-2">
                <FieldLabel htmlFor="cs-slug">URL slug</FieldLabel>
                <div className="flex overflow-hidden rounded-xl border border-gray-200 dark:border-gray-600">
                  <span className="hidden items-center bg-slate-50 px-3 text-xs text-slate-400 sm:inline-flex dark:bg-gray-900/50">
                    /case-studies/
                  </span>
                  <input
                    id="cs-slug"
                    className="input-field !rounded-none !border-0 flex-1"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setField('slug', slugify(e.target.value));
                    }}
                    placeholder="scaling-fintech-startup"
                  />
                </div>
              </div>

              <div>
                <FieldLabel htmlFor="cs-project">Project name</FieldLabel>
                <input
                  id="cs-project"
                  className="input-field"
                  value={form.project_name}
                  onChange={(e) => setField('project_name', e.target.value)}
                  placeholder="e.g. FinCorp Platform"
                />
              </div>

              <div>
                <FieldLabel required htmlFor="cs-industry">Industry</FieldLabel>
                <input
                  id="cs-industry"
                  className={`input-field ${errors.industry ? '!border-rose-400' : ''}`}
                  value={form.industry}
                  onChange={(e) => setField('industry', e.target.value)}
                  placeholder="e.g. Finance, Healthcare"
                />
                {errors.industry && <p className="mt-1 text-xs text-rose-500">{errors.industry}</p>}
              </div>

              <div>
                <FieldLabel htmlFor="cs-service">Service focus</FieldLabel>
                <input
                  id="cs-service"
                  className="input-field"
                  value={form.service}
                  onChange={(e) => setField('service', e.target.value)}
                  placeholder="e.g. Web Application Development"
                />
              </div>

              <div>
                <FieldLabel htmlFor="cs-country">Country</FieldLabel>
                <input
                  id="cs-country"
                  className="input-field"
                  value={form.country}
                  onChange={(e) => setField('country', e.target.value)}
                  placeholder="e.g. United States"
                />
              </div>

              <div>
                <FieldLabel htmlFor="cs-duration">Duration</FieldLabel>
                <input
                  id="cs-duration"
                  className="input-field"
                  value={form.duration}
                  onChange={(e) => setField('duration', e.target.value)}
                  placeholder="e.g. 6 Months"
                />
              </div>

              <div>
                <FieldLabel htmlFor="cs-completion">Completion date</FieldLabel>
                <input
                  id="cs-completion"
                  type="date"
                  className="input-field"
                  value={form.completion_date}
                  onChange={(e) => setField('completion_date', e.target.value)}
                />
              </div>

              <div>
                <FieldLabel htmlFor="cs-team">Team size</FieldLabel>
                <input
                  id="cs-team"
                  type="number"
                  min="0"
                  className="input-field"
                  value={form.team_size}
                  onChange={(e) => setField('team_size', e.target.value)}
                  placeholder="e.g. 8"
                />
              </div>

              <div>
                <FieldLabel htmlFor="cs-url">Project URL</FieldLabel>
                <input
                  id="cs-url"
                  type="url"
                  className="input-field"
                  value={form.project_url}
                  onChange={(e) => setField('project_url', e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <div className="sm:col-span-2">
                <FieldLabel required htmlFor="cs-short">Short description</FieldLabel>
                <textarea
                  id="cs-short"
                  rows={2}
                  className={`input-field resize-y ${errors.short_description ? '!border-rose-400' : ''}`}
                  value={form.short_description}
                  onChange={(e) => setField('short_description', e.target.value)}
                  placeholder="One-line summary for cards and listings"
                  maxLength={500}
                />
                {errors.short_description && (
                  <p className="mt-1 text-xs text-rose-500">{errors.short_description}</p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">Story</h3>
            <p className="mb-4 text-xs text-gray-500">Challenge, solution, outcomes, and supporting lists.</p>
            <div className="space-y-4">
              <div>
                <FieldLabel htmlFor="cs-outcome">Outcome / results</FieldLabel>
                <input
                  id="cs-outcome"
                  className="input-field"
                  value={form.outcome}
                  onChange={(e) => setField('outcome', e.target.value)}
                  placeholder="e.g. Cut infrastructure costs by 35%"
                />
              </div>
              <div>
                <FieldLabel htmlFor="cs-challenge">The challenge</FieldLabel>
                <textarea
                  id="cs-challenge"
                  rows={4}
                  className="input-field resize-y"
                  value={form.challenge}
                  onChange={(e) => setField('challenge', e.target.value)}
                  placeholder="Describe the problem and constraints"
                />
              </div>
              <div>
                <FieldLabel htmlFor="cs-solution">The solution</FieldLabel>
                <textarea
                  id="cs-solution"
                  rows={4}
                  className="input-field resize-y"
                  value={form.solution}
                  onChange={(e) => setField('solution', e.target.value)}
                  placeholder="Explain the approach and tools used"
                />
              </div>
              <div>
                <FieldLabel htmlFor="cs-arch">Architecture</FieldLabel>
                <textarea
                  id="cs-arch"
                  rows={3}
                  className="input-field resize-y"
                  value={form.architecture}
                  onChange={(e) => setField('architecture', e.target.value)}
                  placeholder="Describe topology, caching, services…"
                />
              </div>
              <TagInput
                label="Challenges list"
                value={form.challenges_list}
                onChange={(v) => setField('challenges_list', v)}
                placeholder="Add a challenge and press Enter"
              />
              <TagInput
                label="Solutions list"
                value={form.solutions_list}
                onChange={(v) => setField('solutions_list', v)}
                placeholder="Add a solution and press Enter"
              />
              <TagInput
                label="Key features"
                value={form.key_features}
                onChange={(v) => setField('key_features', v)}
                placeholder="Add a feature and press Enter"
              />
              <TagInput
                label="Before"
                value={form.before_list}
                onChange={(v) => setField('before_list', v)}
                placeholder="Add a before state and press Enter"
              />
              <TagInput
                label="After"
                value={form.after_list}
                onChange={(v) => setField('after_list', v)}
                placeholder="Add an after state and press Enter"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Media & metrics</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              <ImageUploadField
                label="Thumbnail / cover"
                value={form.thumbnail}
                onChange={(v) => setField('thumbnail', v)}
                folder="case-studies"
                prefix="cover"
              />
              <ImageUploadField
                label="Hero banner"
                value={form.hero_image}
                onChange={(v) => setField('hero_image', v)}
                folder="case-studies"
                prefix="banner"
              />
            </div>
            <div className="mt-4">
              <GalleryUploadField
                label="Project gallery"
                value={form.gallery_images}
                onChange={(v) => setField('gallery_images', v)}
                folder="case-studies"
                prefix="gallery"
                max={12}
              />
            </div>
            <div className="mt-4">
              <TagInput
                label="Technologies"
                value={form.technology}
                onChange={(v) => setField('technology', v)}
                placeholder="Add a technology and press Enter"
                hint="Examples: React, Node.js, AWS"
              />
            </div>
            <div className="mt-4">
              <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Business impact metrics
              </p>
              <p className="mb-3 text-xs text-gray-500">Up to 3 stats shown as counters on the detail page.</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {metrics.map((metric, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-gray-200 bg-slate-50/60 p-3 dark:border-gray-600 dark:bg-gray-900/30"
                  >
                    <div className="mb-2 text-xs font-semibold text-gray-400">Metric #{idx + 1}</div>
                    <div className="space-y-2">
                      <input
                        type="text"
                        className="input-field !py-2 text-sm"
                        placeholder="Value (e.g. 45%)"
                        value={metric.value}
                        onChange={(e) => setMetric(idx, 'value', e.target.value)}
                      />
                      <input
                        type="text"
                        className="input-field !py-2 text-sm"
                        placeholder="Label (e.g. Cost Reduction)"
                        value={metric.label}
                        onChange={(e) => setMetric(idx, 'label', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Client</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel required htmlFor="cs-client">Client name</FieldLabel>
                <input
                  id="cs-client"
                  className={`input-field ${errors.client_name ? '!border-rose-400' : ''}`}
                  value={form.client_name}
                  onChange={(e) => setField('client_name', e.target.value)}
                  placeholder="e.g. MediCare Inc."
                />
                {errors.client_name && <p className="mt-1 text-xs text-rose-500">{errors.client_name}</p>}
              </div>
              <div>
                <FieldLabel htmlFor="cs-position">Client position</FieldLabel>
                <input
                  id="cs-position"
                  className="input-field"
                  value={form.client_position}
                  onChange={(e) => setField('client_position', e.target.value)}
                  placeholder="e.g. CTO"
                />
              </div>
              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Client logo"
                  value={form.client_logo}
                  onChange={(v) => setField('client_logo', v)}
                  folder="logos"
                  prefix="client"
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="cs-review">Testimonial</FieldLabel>
                <textarea
                  id="cs-review"
                  rows={3}
                  className="input-field resize-y"
                  value={form.client_review}
                  onChange={(e) => setField('client_review', e.target.value)}
                  placeholder="Paste the client quote here"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Publish</h3>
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
                        active ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'
                      }`}
                    >
                      {active && <FaCheck className="text-[10px]" />}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                        {opt.label}
                      </span>
                      <span className="text-xs text-gray-500">{opt.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-200 px-3.5 py-3 dark:border-gray-600">
              <span>
                <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                  Featured case study
                </span>
                <span className="text-xs text-gray-500">Highlight on home and listings</span>
              </span>
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={!!form.is_featured}
                onChange={(e) => setField('is_featured', e.target.checked)}
              />
            </label>

            <div className="mt-4">
              <FieldLabel htmlFor="cs-order">Display order</FieldLabel>
              <input
                id="cs-order"
                type="number"
                min="0"
                className="input-field"
                value={form.display_order}
                onChange={(e) => setField('display_order', e.target.value)}
              />
            </div>
          </section>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-gray-100 bg-white px-4 py-3 sm:flex-row sm:justify-end sm:px-6 dark:border-gray-700 dark:bg-gray-800">
          <button type="button" onClick={onClose} className="btn-outline !py-2 !px-4 text-sm">
            Cancel
          </button>
          <button type="submit" disabled={isPending} className="btn-primary !py-2 !px-5 text-sm">
            {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create case study'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
