import { useEffect, useState } from 'react';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', desc: 'Not shown on the website' },
  { value: 'published', label: 'Published', desc: 'Visible on careers page' },
  { value: 'archived', label: 'Archived' },
];

const EMPTY_FORM = {
  name: '',
  position: '',
  experience: '',
  photo: '',
  review: '',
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

export default function EmployeeTestimonialFormModal({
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
    if (!String(form.name || '').trim()) next.name = 'Employee name is required';
    if (!String(form.position || '').trim()) next.position = 'Role is required';
    if (String(form.review || '').trim().length < 10) {
      next.review = 'Story must be at least 10 characters';
    }
    const exp = String(form.experience ?? '').trim();
    if (exp !== '' && !/^[0-9]+$/.test(exp)) {
      next.experience = 'Please enter a valid numeric experience value';
    } else if (exp !== '' && parseInt(exp, 10) < 0) {
      next.experience = 'Experience cannot be negative';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      testimonial_type: 'employee',
      type: 'employee',
    });
  };

  const handleSaveDraft = () => {
    if (!validate()) return;
    onSubmit({
      ...form,
      testimonial_type: 'employee',
      type: 'employee',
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
      title={isEdit ? 'Edit employee testimonial' : 'New employee testimonial'}
      subtitle="Published stories appear in the Employee Testimonials section on the careers page."
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Employee</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel required htmlFor="e-name">Name</FieldLabel>
                <input
                  id="e-name"
                  className={`input-field ${errors.name ? '!border-rose-400' : ''}`}
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="Jane Doe"
                  autoFocus
                />
                {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
              </div>
              <div>
                <FieldLabel required htmlFor="e-position">Role</FieldLabel>
                <input
                  id="e-position"
                  className={`input-field ${errors.position ? '!border-rose-400' : ''}`}
                  value={form.position || ''}
                  onChange={(e) => setField('position', e.target.value)}
                  placeholder="Senior Frontend Engineer"
                />
                {errors.position && <p className="mt-1 text-xs text-rose-500">{errors.position}</p>}
              </div>
              <div>
                <FieldLabel htmlFor="e-experience">Experience at AppZ (years)</FieldLabel>
                <input
                  id="e-experience"
                  type="number"
                  min="0"
                  step="1"
                  className={`input-field ${errors.experience ? '!border-rose-400' : ''}`}
                  value={form.experience ?? ''}
                  onChange={(e) => setField('experience', e.target.value)}
                  placeholder="e.g. 4"
                />
                {errors.experience && <p className="mt-1 text-xs text-rose-500">{errors.experience}</p>}
              </div>
              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Photo"
                  value={form.photo}
                  onChange={(v) => setField('photo', v)}
                  folder="testimonials"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Story</h3>
            <div>
              <FieldLabel required htmlFor="e-review">Testimonial</FieldLabel>
              <textarea
                id="e-review"
                className={`input-field ${errors.review ? '!border-rose-400' : ''}`}
                rows={5}
                value={form.review || ''}
                onChange={(e) => setField('review', e.target.value)}
                placeholder="What they love about working at AppZ Makers…"
              />
              {errors.review && <p className="mt-1 text-xs text-rose-500">{errors.review}</p>}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <FieldLabel htmlFor="e-status">Status</FieldLabel>
            <select
              id="e-status"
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
