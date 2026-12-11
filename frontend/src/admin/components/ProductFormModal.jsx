import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FaCheck } from 'react-icons/fa';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';
import GalleryUploadField from './GalleryUploadField';
import TagInput from './TagInput';
import ShortDescriptionField from './ShortDescriptionField';
import { adminApi } from '../../api/services';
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

const EMPTY_FORM = {
  title: '',
  slug: '',
  short_description: '',
  description: '',
  logo: '',
  screenshot: '',
  gallery_images: '',
  demo_link: '',
  video_url: '',
  clients: '',
  related_services: '',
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

export default function ProductFormModal({
  open,
  onClose,
  editItem,
  initialForm,
  onSubmit,
  isPending,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const { data: servicesData } = useQuery({
    queryKey: ['services-title-options'],
    queryFn: () => adminApi.crud('services').getAll({ page: 1, limit: 100 }),
    enabled: open,
  });

  const serviceOptions = useMemo(() => {
    return (servicesData?.data || [])
      .filter((s) => s?.slug || s?.title)
      .slice()
      .sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
  }, [servicesData]);

  const selectedRelated = useMemo(() => {
    return String(form.related_services || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }, [form.related_services]);

  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY_FORM, ...(initialForm || {}) });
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

  const toggleRelated = (slug) => {
    const set = new Set(selectedRelated);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    setField('related_services', [...set].join(', '));
  };

  const validate = () => {
    const next = {};
    if (!String(form.title || '').trim()) next.title = 'Product name is required';
    const desc = normalizeDescription(form.description || form.short_description || '');
    if (desc.length < 10) next.description = 'Add a description (at least 10 characters)';
    if (countWords(form.short_description) > SHORT_DESCRIPTION_MAX_WORDS) {
      next.short_description = `Short description must be at most ${SHORT_DESCRIPTION_MAX_WORDS} words`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildPayload = (overrides = {}) => ({
    ...form,
    title: form.title,
    name: form.title,
    slug: form.slug || slugify(form.title),
    short_description: normalizeShortDescription(form.short_description),
    description: normalizeDescription(form.description),
    thumbnail: form.screenshot || form.thumbnail || '',
    is_featured: form.is_featured ? 1 : 0,
    display_order: Number(form.display_order) || 0,
    ...overrides,
  });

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
      title={isEdit ? 'Edit product' : 'Add product'}
      subtitle="Name, media, clients, demo link, and related services for the public products page."
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Basics</h3>
            <div className="space-y-4">
              <div>
                <FieldLabel required htmlFor="prod-title">Product name</FieldLabel>
                <input
                  id="prod-title"
                  className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="e.g. SmartCare HMS"
                  autoFocus
                />
                {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
              </div>

              <ShortDescriptionField
                id="prod-short"
                value={form.short_description}
                onChange={(v) => setField('short_description', v)}
                error={errors.short_description}
                placeholder="One-line summary for product cards"
              />

              <div>
                <FieldLabel required htmlFor="prod-desc">Description</FieldLabel>
                <textarea
                  id="prod-desc"
                  rows={5}
                  className={`input-field resize-y ${errors.description ? '!border-rose-400' : ''}`}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  onBlur={() =>
                    setField('description', normalizeDescription(form.description))
                  }
                  placeholder="Full product description for the detail page"
                />
                {errors.description && <p className="mt-1 text-xs text-rose-500">{errors.description}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Media & demo</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              <ImageUploadField
                label="Product logo"
                value={form.logo}
                onChange={(v) => setField('logo', v)}
                folder="products"
                prefix="product-logo"
              />
              <ImageUploadField
                label="Product screenshot"
                value={form.screenshot}
                onChange={(v) => setField('screenshot', v)}
                folder="products"
                prefix="product-shot"
              />
            </div>
            <div className="mt-4">
              <GalleryUploadField
                label="Additional screenshots (optional)"
                value={form.gallery_images}
                onChange={(v) => setField('gallery_images', v)}
                folder="products"
                prefix="product-gallery"
                max={8}
              />
            </div>
            <div className="mt-4">
              <FieldLabel htmlFor="prod-demo">Demo link (optional)</FieldLabel>
              <input
                id="prod-demo"
                type="url"
                className="input-field"
                value={form.demo_link}
                onChange={(e) => setField('demo_link', e.target.value)}
                placeholder="https://demo.example.com"
              />
            </div>
            <div className="mt-4">
              <FieldLabel htmlFor="prod-video">YouTube Demo Video URL (optional)</FieldLabel>
              <input
                id="prod-video"
                type="url"
                className="input-field"
                value={form.video_url}
                onChange={(e) => setField('video_url', e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              />
              <p className="mt-1 text-xs text-gray-500">
                Provide a YouTube link to show a responsive video demo player on the product page.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">Clients</h3>
            <p className="mb-4 text-xs text-gray-500">One or more client names using this product.</p>
            <TagInput
              label="Client names"
              value={form.clients}
              onChange={(v) => setField('clients', v)}
              placeholder="Add a client and press Enter"
              hint="Examples: Acme Corp, MediCare Hospital"
            />
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">Related services</h3>
            <p className="mb-4 text-xs text-gray-500">Select services this product is connected to.</p>
            {serviceOptions.length === 0 ? (
              <p className="text-sm text-gray-500">No services available yet. Create services first.</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {serviceOptions.map((s) => {
                  const slug = s.slug || String(s.id);
                  const active = selectedRelated.includes(slug);
                  return (
                    <button
                      key={s.id || slug}
                      type="button"
                      onClick={() => toggleRelated(slug)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                        active
                          ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/40 dark:text-blue-200'
                          : 'border-gray-200 text-gray-700 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700/40'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                          active ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'
                        }`}
                      >
                        {active && <FaCheck className="text-[10px]" />}
                      </span>
                      <span className="min-w-0 truncate font-medium">{s.title || slug}</span>
                    </button>
                  );
                })}
              </div>
            )}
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
                      <span className="block text-sm font-semibold text-gray-900 dark:text-white">{opt.label}</span>
                      <span className="text-xs text-gray-500">{opt.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-200 px-3.5 py-3 dark:border-gray-600">
              <span>
                <span className="block text-sm font-semibold text-gray-900 dark:text-white">Featured product</span>
                <span className="text-xs text-gray-500">Highlight on listings when available</span>
              </span>
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={!!form.is_featured}
                onChange={(e) => setField('is_featured', e.target.checked)}
              />
            </label>

            <div className="mt-4">
              <FieldLabel htmlFor="prod-order">Display order</FieldLabel>
              <input
                id="prod-order"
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
            {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
