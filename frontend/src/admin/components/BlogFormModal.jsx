import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';
import TagInput from './TagInput';
import { adminApi } from '../../api/services';

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft', desc: 'Hidden on the website' },
  { value: 'published', label: 'Published', desc: 'Visible on /blog' },
  { value: 'archived', label: 'Archived', desc: 'Kept but not shown' },
];

const EMPTY_FORM = {
  title: '',
  excerpt: '',
  content: '',
  thumbnail: '',
  category_id: '',
  tags: '',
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

export default function BlogFormModal({
  open,
  onClose,
  editItem,
  initialForm,
  onSubmit,
  isPending,
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [newCategory, setNewCategory] = useState('');

  const { data: categoriesRes } = useQuery({
    queryKey: ['blog-categories'],
    queryFn: () => adminApi.crud('blog-categories').getAll({ page: 1, limit: 100, status: 'active' }),
    enabled: open,
  });

  const categories = useMemo(
    () => (categoriesRes?.data || []).filter((c) => c?.id && c?.name),
    [categoriesRes]
  );

  const createCategory = useMutation({
    mutationFn: (name) => adminApi.crud('blog-categories').create({ name, status: 'active' }),
    onSuccess: (body) => {
      const created = body?.data;
      queryClient.invalidateQueries({ queryKey: ['blog-categories'] });
      if (created?.id) setField('category_id', String(created.id));
      setNewCategory('');
      toast.success('Category created');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to create category');
    },
  });

  useEffect(() => {
    if (!open) return;
    setForm({ ...EMPTY_FORM, ...(initialForm || {}) });
    setErrors({});
    setNewCategory('');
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
    if (!String(form.title || '').trim()) next.title = 'Title is required';
    const content = String(form.content || '').trim();
    if (content.length < 20) next.content = 'Content must be at least 20 characters';
    if (!form.category_id) next.category_id = 'Select a category';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      category_id: Number(form.category_id),
      is_featured: form.is_featured ? 1 : 0,
    });
  };

  const handleSaveDraft = () => {
    if (!validate()) return;
    onSubmit({
      ...form,
      category_id: Number(form.category_id),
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
      title={isEdit ? 'Edit blog post' : 'New blog post'}
      subtitle="Published posts appear on the public Blog page and homepage."
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Article</h3>
            <div className="space-y-4">
              <div>
                <FieldLabel required htmlFor="blog-title">Title</FieldLabel>
                <input
                  id="blog-title"
                  className={`input-field ${errors.title ? '!border-rose-400' : ''}`}
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="e.g. How we ship cloud-native products"
                  autoFocus
                />
                {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
              </div>
              <div>
                <FieldLabel htmlFor="blog-excerpt">Excerpt</FieldLabel>
                <textarea
                  id="blog-excerpt"
                  className="input-field"
                  rows={2}
                  maxLength={500}
                  value={form.excerpt || ''}
                  onChange={(e) => setField('excerpt', e.target.value)}
                  placeholder="Short summary shown on cards and search results"
                />
              </div>
              <div>
                <FieldLabel required htmlFor="blog-content">Content</FieldLabel>
                <textarea
                  id="blog-content"
                  className={`input-field ${errors.content ? '!border-rose-400' : ''}`}
                  rows={10}
                  value={form.content || ''}
                  onChange={(e) => setField('content', e.target.value)}
                  placeholder="Full article (plain text or HTML). At least 20 characters."
                />
                {errors.content && <p className="mt-1 text-xs text-rose-500">{errors.content}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Publishing</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel required htmlFor="blog-category">Category</FieldLabel>
                <select
                  id="blog-category"
                  className={`input-field ${errors.category_id ? '!border-rose-400' : ''}`}
                  value={form.category_id || ''}
                  onChange={(e) => setField('category_id', e.target.value)}
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                {errors.category_id && <p className="mt-1 text-xs text-rose-500">{errors.category_id}</p>}
                <div className="mt-2 flex gap-2">
                  <input
                    className="input-field flex-1"
                    placeholder="New category name"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-outline shrink-0 !px-3 text-sm"
                    disabled={!newCategory.trim() || createCategory.isPending}
                    onClick={() => createCategory.mutate(newCategory.trim())}
                  >
                    Add
                  </button>
                </div>
              </div>
              <div>
                <FieldLabel htmlFor="blog-status">Status</FieldLabel>
                <select
                  id="blog-status"
                  className="input-field"
                  value={form.status || 'draft'}
                  onChange={(e) => setField('status', e.target.value)}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label} — {o.desc}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-4">
              <TagInput
                label="Tags"
                hint="Press Enter to add"
                value={form.tags || ''}
                onChange={(v) => setField('tags', v)}
                placeholder="cloud, ai, product"
              />
            </div>
            <label className="mt-4 flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!!form.is_featured}
                onChange={(e) => setField('is_featured', e.target.checked)}
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Featured on homepage</span>
            </label>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
            <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Cover image</h3>
            <ImageUploadField
              label="Cover"
              value={form.thumbnail}
              onChange={(v) => setField('thumbnail', v)}
              folder="blogs"
            />
          </section>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:px-6 dark:border-gray-700">
          <button type="button" onClick={handleSaveDraft} disabled={isPending} className="btn-outline flex-1">
            {isPending ? 'Saving…' : 'Save draft'}
          </button>
          <button type="submit" disabled={isPending} className="btn-primary flex-1">
            {isPending ? 'Saving…' : isEdit ? 'Update post' : 'Create post'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
