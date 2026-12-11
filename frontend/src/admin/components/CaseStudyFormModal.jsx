import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FaCheck } from 'react-icons/fa';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';
import GalleryUploadField from './GalleryUploadField';
import TagInput from './TagInput';
import ShortDescriptionField from './ShortDescriptionField';
import CreatableSelect from './CreatableSelect';
import { adminApi, publicApi } from '../../api/services';
import {
  SHORT_DESCRIPTION_MAX_WORDS,
  countWords,
  normalizeDescription,
  normalizeShortDescription,
} from '../../utils/textFormat';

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
  video_url: '',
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
  const [errors, setErrors] = useState({});

  // Custom locally added industries and countries that can be discarded if unused
  const [customIndustries, setCustomIndustries] = useState(() => {
    try {
      const stored = localStorage.getItem('appz_custom_industries');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [customCountries, setCustomCountries] = useState(() => {
    try {
      const stored = localStorage.getItem('appz_custom_countries');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const queryClient = useQueryClient();

  // Query existing case studies to extract all existing industries and countries
  const { data: caseStudiesRes } = useQuery({
    queryKey: ['case-studies-distinct-options'],
    queryFn: () => adminApi.crud('case-studies').getAll({ page: 1, limit: 100 }),
    enabled: open,
    staleTime: 60 * 1000,
  });

  // Also query registered countries from countries API
  const { data: countriesRes } = useQuery({
    queryKey: ['admin-countries-list'],
    queryFn: () => publicApi.getCountries({ limit: 150 }),
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });

  // Set of industries actually used in existing case studies
  const usedIndustries = useMemo(() => {
    const set = new Set();
    (caseStudiesRes?.data || []).forEach((cs) => {
      const ind = cs.industry || cs.client_industry;
      if (ind && typeof ind === 'string') set.add(ind.trim().toLowerCase());
    });
    return set;
  }, [caseStudiesRes]);

  // Set of countries actually used in existing case studies
  const usedCountriesInCaseStudies = useMemo(() => {
    const set = new Set();
    (caseStudiesRes?.data || []).forEach((cs) => {
      if (cs.country && typeof cs.country === 'string') set.add(cs.country.trim().toLowerCase());
    });
    return set;
  }, [caseStudiesRes]);

  // Extract distinct list of already added industries with isDeletable indicator
  const industryOptions = useMemo(() => {
    const list = caseStudiesRes?.data || [];
    const map = new Map();

    // Default system industries (not deletable)
    ['Technology', 'Healthcare', 'Finance', 'E-commerce', 'Education', 'Real Estate', 'Logistics'].forEach((name) => {
      map.set(name.toLowerCase(), { value: name, label: name, isDeletable: false });
    });

    // Industries from existing case studies
    list.forEach((cs) => {
      const ind = cs.industry || cs.client_industry;
      if (ind && typeof ind === 'string' && ind.trim()) {
        const trimmed = ind.trim();
        // If used in case studies, cannot be deleted
        map.set(trimmed.toLowerCase(), { value: trimmed, label: trimmed, isDeletable: false });
      }
    });

    // Custom added industries - if NOT used in any case study, they CAN be deleted!
    customIndustries.forEach((name) => {
      if (name && typeof name === 'string' && name.trim()) {
        const trimmed = name.trim();
        const lower = trimmed.toLowerCase();
        const isUsed = usedIndustries.has(lower);
        map.set(lower, {
          value: trimmed,
          label: trimmed,
          isDeletable: !isUsed,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [caseStudiesRes, customIndustries, usedIndustries]);

  // Extract distinct list of already added countries with isDeletable indicator
  const countryOptions = useMemo(() => {
    const map = new Map();

    // Registered countries from database (cannot delete system ones here, or mark deletable if 0 managers and not in case studies)
    (countriesRes?.data || []).forEach((c) => {
      if (c.countryName && typeof c.countryName === 'string') {
        const trimmed = c.countryName.trim();
        const lower = trimmed.toLowerCase();
        const hasManagers = (c.managers && c.managers.length > 0) || (c.managerCount > 0);
        const inCaseStudies = usedCountriesInCaseStudies.has(lower);
        // Only deletable if not used anywhere (neither in case studies nor has consultants/managers)
        const isDeletable = !inCaseStudies && !hasManagers;
        map.set(lower, {
          value: trimmed,
          label: trimmed,
          countryId: c.id,
          isDeletable,
        });
      }
    });

    // Countries from existing case studies (not deletable because used)
    (caseStudiesRes?.data || []).forEach((cs) => {
      if (cs.country && typeof cs.country === 'string' && cs.country.trim()) {
        const trimmed = cs.country.trim();
        map.set(trimmed.toLowerCase(), {
          value: trimmed,
          label: trimmed,
          isDeletable: false,
        });
      }
    });

    // Custom added countries
    customCountries.forEach((name) => {
      if (name && typeof name === 'string' && name.trim()) {
        const trimmed = name.trim();
        const lower = trimmed.toLowerCase();
        const isUsed = usedCountriesInCaseStudies.has(lower);
        if (!map.has(lower)) {
          map.set(lower, {
            value: trimmed,
            label: trimmed,
            isDeletable: !isUsed,
          });
        }
      }
    });

    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [countriesRes, caseStudiesRes, customCountries, usedCountriesInCaseStudies]);

  const handleAddIndustry = (newInd) => {
    setField('industry', newInd);
    if (newInd && !customIndustries.includes(newInd)) {
      const updated = [...customIndustries, newInd];
      setCustomIndustries(updated);
      try {
        localStorage.setItem('appz_custom_industries', JSON.stringify(updated));
      } catch (e) {
        /* ignore */
      }
    }
  };

  const handleDeleteIndustry = (opt) => {
    const updated = customIndustries.filter(
      (item) => item.toLowerCase() !== opt.value.toLowerCase()
    );
    setCustomIndustries(updated);
    try {
      localStorage.setItem('appz_custom_industries', JSON.stringify(updated));
    } catch (e) {
      /* ignore */
    }
  };

  const handleEditIndustry = (opt, newName) => {
    if (!newName || !newName.trim()) return;
    const trimmed = newName.trim();
    const oldVal = opt.value;

    const updated = customIndustries.map((ind) =>
      ind.toLowerCase() === oldVal.toLowerCase() ? trimmed : ind
    );
    if (!updated.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      updated.push(trimmed);
    }
    setCustomIndustries(updated);
    try {
      localStorage.setItem('appz_custom_industries', JSON.stringify(updated));
    } catch (e) {
      /* ignore */
    }

    if (form.industry && form.industry.toLowerCase() === oldVal.toLowerCase()) {
      setField('industry', trimmed);
    }
  };

  const handleAddCountry = (newCountry) => {
    setField('country', newCountry);
    if (newCountry && !customCountries.includes(newCountry)) {
      const updated = [...customCountries, newCountry];
      setCustomCountries(updated);
      try {
        localStorage.setItem('appz_custom_countries', JSON.stringify(updated));
      } catch (e) {
        /* ignore */
      }
    }
  };

  const handleDeleteCountry = async (opt) => {
    // If it's a registered DB country with an id, delete via adminApi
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

  useEffect(() => {
    if (!open) return;
    const next = { ...EMPTY_FORM, ...(initialForm || {}) };
    setForm(next);
    setMetrics(parseMetrics(initialForm?.business_metrics));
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
    const short = normalizeShortDescription(
      form.short_description || form.outcome || form.challenge || ''
    );
    if (short.length < 10) {
      next.short_description = 'Add a short description (at least 10 characters)';
    }
    if (countWords(form.short_description) > SHORT_DESCRIPTION_MAX_WORDS) {
      next.short_description = `Short description must be at most ${SHORT_DESCRIPTION_MAX_WORDS} words`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildPayload = (overrides = {}) => {
    const filteredMetrics = metrics.filter((m) => m.value || m.label);
    return {
      ...form,
      short_description: normalizeShortDescription(form.short_description),
      challenge: normalizeDescription(form.challenge),
      solution: normalizeDescription(form.solution),
      outcome: normalizeDescription(form.outcome),
      process: normalizeDescription(form.process),
      architecture: normalizeDescription(form.architecture),
      business_metrics: JSON.stringify(filteredMetrics),
      slug: form.slug || slugify(form.title),
      is_featured: form.is_featured ? 1 : 0,
      display_order: Number(form.display_order) || 0,
      ...overrides,
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(buildPayload());
  };

  const handleSaveDraft = () => {
    if (!validate()) return;
    onSubmit(buildPayload({ status: 'draft' }));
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
                <CreatableSelect
                  id="cs-industry"
                  label="Industry"
                  required
                  value={form.industry}
                  onChange={handleAddIndustry}
                  options={industryOptions}
                  onDeleteOption={handleDeleteIndustry}
                  onEditOption={handleEditIndustry}
                  placeholder="Select or type new industry..."
                  newOptionPrompt="Add new industry"
                  error={errors.industry}
                />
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
                <CreatableSelect
                  id="cs-country"
                  label="Country"
                  value={form.country}
                  onChange={handleAddCountry}
                  options={countryOptions}
                  onDeleteOption={handleDeleteCountry}
                  onEditOption={handleEditCountry}
                  placeholder="Select or type new country..."
                  newOptionPrompt="Add new country"
                  error={errors.country}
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
                <ShortDescriptionField
                  id="cs-short"
                  required
                  value={form.short_description}
                  onChange={(v) => setField('short_description', v)}
                  error={errors.short_description}
                  placeholder="One-line summary for cards and listings"
                />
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
              <FieldLabel htmlFor="cs-video">YouTube Video URL (optional)</FieldLabel>
              <input
                id="cs-video"
                type="url"
                className="input-field"
                value={form.video_url}
                onChange={(e) => setField('video_url', e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              />
              <p className="mt-1 text-xs text-gray-500">
                Provide a YouTube link to display an interactive video walkthrough on the public case study page.
              </p>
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
          <button type="button" onClick={handleSaveDraft} disabled={isPending} className="btn-outline !py-2 !px-4 text-sm">
            {isPending ? 'Saving…' : 'Save draft'}
          </button>
          <button type="submit" disabled={isPending} className="btn-primary !py-2 !px-5 text-sm">
            {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create case study'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
