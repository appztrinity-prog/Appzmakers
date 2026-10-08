import { useEffect, useState } from 'react';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', desc: 'Not shown on the website' },
  { value: 'approved', label: 'Approved', desc: 'Reviewed, still hidden' },
  { value: 'published', label: 'Published', desc: 'Visible on the website' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'archived', label: 'Archived' },
];

const EMPTY_FORM = {
  name: '',
  company: '',
  position: '',
  photo: '',
  company_logo: '',
  rating: 5,
  review: '',
  country: '',
  project_name: '',
  is_featured: false,
  status: 'published',
};

function FieldLabel({ children, required, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
      {children}
      {required && <span className="ml-0.5 text-rose-500">*</span>}
    </label>
  );
}

export default function TestimonialFormModal({
  open,
  onClose,
  editItem,
  initialForm,
  onSubmit,
  isPending,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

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

  const validate = () => {
    const next = {};
    if (!String(form.name || '').trim()) next.name = 'Client name is required';
    if (!String(form.company || '').trim()) next.company = 'Company is required';
    if (String(form.review || '').trim().length < 10) {
      next.review = 'Review must be at least 10 characters';
    }
    const rating = Number(form.rating);
    if (!rating || rating < 1 || rating > 5) next.rating = 'Rating must be 1–5';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      rating: Number(form.rating) || 5,
      is_featured: form.is_featured ? 1 : 0,
      testimonial_type: 'client',
      type: 'client',
    });
  };

  const handleSaveDraft = () => {
    if (!validate()) return;
    onSubmit({
      ...form,
      rating: Number(form.rating) || 5,
      is_featured: form.is_featured ? 1 : 0,
      testimonial_type: 'client',
      type: 'client',
      status: 'pending',
    });
  };

  const isEdit = Boolean(editItem);

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      flush
      closeOnBackdrop={false}
      title={isEdit ? 'Edit testimonial' : 'New testimonial'}
      subtitle="Published testimonials appear on the homepage, About page, and service pages."
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Client</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel required htmlFor="t-name">Client name</FieldLabel>
                <input
                  id="t-name"
                  className={`input-field ${errors.name ? '!border-rose-400' : ''}`}
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="Jane Doe"
                  autoFocus
                />
                {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
              </div>
              <div>
                <FieldLabel htmlFor="t-position">Role / designation</FieldLabel>
                <input
                  id="t-position"
                  className="input-field"
                  value={form.position || ''}
                  onChange={(e) => setField('position', e.target.value)}
                  placeholder="CTO"
                />
              </div>
              <div>
                <FieldLabel required htmlFor="t-company">Company</FieldLabel>
                <input
                  id="t-company"
                  className={`input-field ${errors.company ? '!border-rose-400' : ''}`}
                  value={form.company}
                  onChange={(e) => setField('company', e.target.value)}
                  placeholder="Acme Inc."
                />
                {errors.company && <p className="mt-1 text-xs text-rose-500">{errors.company}</p>}
              </div>
              <div>
                <FieldLabel htmlFor="t-country">Country</FieldLabel>
                <input
                  id="t-country"
                  className="input-field"
                  value={form.country || ''}
                  onChange={(e) => setField('country', e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="t-project">Project name</FieldLabel>
                <input
                  id="t-project"
                  className="input-field"
                  value={form.project_name || ''}
                  onChange={(e) => setField('project_name', e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Review</h3>
            <div className="mb-4">
              <FieldLabel required htmlFor="t-rating">Rating</FieldLabel>
              <select
                id="t-rating"
                className={`input-field max-w-[160px] ${errors.rating ? '!border-rose-400' : ''}`}
                value={form.rating}
                onChange={(e) => setField('rating', Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel required htmlFor="t-review">Testimonial</FieldLabel>
              <textarea
                id="t-review"
                className={`input-field ${errors.review ? '!border-rose-400' : ''}`}
                rows={5}
                value={form.review || ''}
                onChange={(e) => setField('review', e.target.value)}
                placeholder="What the client said about working with AppZ Makers…"
              />
              {errors.review && <p className="mt-1 text-xs text-rose-500">{errors.review}</p>}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Media</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              <ImageUploadField
                label="Client photo"
                value={form.photo}
                onChange={(v) => setField('photo', v)}
                folder="testimonials"
                prefix="client"
                hint="Square photo works best · JPG, PNG, WebP · max 5MB"
              />
              <ImageUploadField
                label="Company logo"
                value={form.company_logo}
                onChange={(v) => setField('company_logo', v)}
                folder="testimonials"
                prefix="logo"
                hint="Transparent PNG or SVG preferred · max 5MB"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Visibility</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="t-status">Status</FieldLabel>
                <select
                  id="t-status"
                  className="input-field"
                  value={form.status || 'published'}
                  onChange={(e) => setField('status', e.target.value)}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}{o.desc ? ` — ${o.desc}` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <label className="mt-7 flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={!!form.is_featured}
                  onChange={(e) => setField('is_featured', e.target.checked)}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Featured</span>
              </label>
            </div>
          </section>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:px-6 dark:border-gray-700">
          <button type="button" onClick={handleSaveDraft} disabled={isPending} className="btn-outline flex-1">
            {isPending ? 'Saving…' : 'Save draft'}
          </button>
          <button type="submit" disabled={isPending} className="btn-primary flex-1">
            {isPending ? 'Saving…' : isEdit ? 'Update testimonial' : 'Create testimonial'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
