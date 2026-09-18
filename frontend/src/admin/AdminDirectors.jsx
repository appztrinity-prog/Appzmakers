import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { FaEdit, FaPlus, FaSearch, FaTrash } from 'react-icons/fa';
import { adminApi } from '../api/services';
import { resolveMediaUrl } from '../utils/mediaUrl';
import ConfirmDialog from './components/ConfirmDialog';
import Modal from './components/Modal';
import ImageUploadField from './components/ImageUploadField';

const STATUS_STYLES = {
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-gray-100 text-gray-600',
};

const EMPTY_EDU = { degree: '', institution: '', year: '', description: '' };
const EMPTY_EXP = { title: '', company: '', period: '', description: '' };
const EMPTY_ACH = { title: '', year: '', description: '' };

const EMPTY_FORM = {
  name: '',
  designation: '',
  tagline: '',
  image: '',
  banner_image: '',
  description: '',
  biography: '',
  quote: '',
  email: '',
  phone: '',
  location: '',
  website: '',
  linkedin: '',
  twitter: '',
  facebook: '',
  instagram: '',
  youtube: '',
  experience_years: '',
  education: [{ ...EMPTY_EDU }],
  experience: [{ ...EMPTY_EXP }],
  achievements: [{ ...EMPTY_ACH }],
  specialtiesText: '',
  display_order: 0,
  status: 'active',
};

function formatStatus(value) {
  return String(value || 'inactive').replace(/\b\w/g, (c) => c.toUpperCase());
}

function asRows(value, emptyRow) {
  if (!Array.isArray(value) || value.length === 0) return [{ ...emptyRow }];
  return value.map((item) => ({ ...emptyRow, ...item }));
}

function toForm(row) {
  if (!row) return null;
  const specialties = Array.isArray(row.specialties) ? row.specialties : [];
  return {
    name: row.name || '',
    designation: row.designation || '',
    tagline: row.tagline || '',
    image: row.image || '',
    banner_image: row.banner_image || row.bannerImage || '',
    description: row.description || '',
    biography: row.biography || '',
    quote: row.quote || '',
    email: row.email || '',
    phone: row.phone || '',
    location: row.location || '',
    website: row.website || '',
    linkedin: row.linkedin || '',
    twitter: row.twitter || '',
    facebook: row.facebook || '',
    instagram: row.instagram || '',
    youtube: row.youtube || '',
    experience_years: row.experience_years ?? row.experienceYears ?? '',
    education: asRows(row.education, EMPTY_EDU),
    experience: asRows(row.experience, EMPTY_EXP),
    achievements: asRows(row.achievements, EMPTY_ACH),
    specialtiesText: specialties.join('\n'),
    display_order: row.display_order ?? row.displayOrder ?? 0,
    status: row.status || 'active',
  };
}

function SectionTitle({ children }) {
  return (
    <h3 className="border-b border-gray-100 pb-2 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:border-gray-700 dark:text-gray-400">
      {children}
    </h3>
  );
}

function RepeatableBlock({ label, rows, onChange, emptyRow, fields, addLabel }) {
  const updateRow = (index, key, value) => {
    onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  };
  const removeRow = (index) => {
    const next = rows.filter((_, i) => i !== index);
    onChange(next.length ? next : [{ ...emptyRow }]);
  };
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
        <button
          type="button"
          onClick={() => onChange([...rows, { ...emptyRow }])}
          className="text-xs font-semibold text-primary-700 hover:underline"
        >
          + {addLabel}
        </button>
      </div>
      <div className="space-y-3">
        {rows.map((row, index) => (
          <div key={index} className="rounded-xl border border-gray-100 p-3 dark:border-gray-700">
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.name} className={field.wide ? 'sm:col-span-2' : ''}>
                  <input
                    className="input-field"
                    placeholder={field.placeholder}
                    value={row[field.name] || ''}
                    onChange={(e) => updateRow(index, field.name, e.target.value)}
                  />
                </div>
              ))}
            </div>
            {rows.length > 1 && (
              <button
                type="button"
                onClick={() => removeRow(index)}
                className="mt-2 text-xs font-semibold text-rose-500"
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDirectors() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const api = adminApi.crud('directors');

  const { data, isLoading } = useQuery({
    queryKey: ['directors', page, search, statusFilter],
    queryFn: () =>
      api.getAll({
        page,
        limit: 12,
        ...(search ? { search } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['directors'] });
    queryClient.invalidateQueries({ queryKey: ['about'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editItem ? api.update(editItem.id, payload) : api.create(payload),
    onSuccess: () => {
      toast.success(editItem ? 'Director profile updated' : 'Director profile created');
      setShowForm(false);
      setEditItem(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(
        err?.response?.data?.message ||
          err?.response?.data?.errors?.[0]?.msg ||
          'Failed to save director'
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(id),
    onSuccess: () => {
      toast.success('Director deleted');
      setDeleteId(null);
      invalidate();
    },
    onError: () => toast.error('Failed to delete director'),
  });

  const toggleStatus = async (row) => {
    const next = row.status === 'active' ? 'inactive' : 'active';
    try {
      await api.patchStatus(row.id, next);
      toast.success(next === 'active' ? 'Visible on About page' : 'Hidden from About page');
      invalidate();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    }
  };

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

  const openCreate = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (row) => {
    setEditItem(row);
    setForm(toForm(row));
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!String(form.name || '').trim()) next.name = 'Name is required';
    if (!String(form.designation || '').trim()) next.designation = 'Designation is required';
    setErrors(next);
    if (Object.keys(next).length) return;

    const cleanRows = (rows, requiredKeys) =>
      (rows || []).filter((row) => requiredKeys.some((key) => String(row[key] || '').trim()));

    saveMutation.mutate({
      ...form,
      banner_image: form.banner_image || null,
      experience_years: form.experience_years === '' ? null : Number(form.experience_years),
      education: cleanRows(form.education, ['degree', 'institution']),
      experience: cleanRows(form.experience, ['title', 'company']),
      achievements: cleanRows(form.achievements, ['title']),
      specialties: String(form.specialtiesText || '')
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
      display_order: Number(form.display_order) || 0,
    });
  };

  const handleSaveDraft = () => {
    const next = {};
    if (!String(form.name || '').trim()) next.name = 'Name is required';
    if (!String(form.designation || '').trim()) next.designation = 'Designation is required';
    setErrors(next);
    if (Object.keys(next).length) return;

    const cleanRows = (rows, requiredKeys) =>
      (rows || []).filter((row) => requiredKeys.some((key) => String(row[key] || '').trim()));

    saveMutation.mutate({
      ...form,
      banner_image: form.banner_image || null,
      experience_years: form.experience_years === '' ? null : Number(form.experience_years),
      education: cleanRows(form.education, ['degree', 'institution']),
      experience: cleanRows(form.experience, ['title', 'company']),
      achievements: cleanRows(form.achievements, ['title']),
      specialties: String(form.specialtiesText || '')
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
      display_order: Number(form.display_order) || 0,
      status: 'inactive',
    });
  };

  const rows = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl dark:text-white">Director</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Full portfolio shown on About Us → Director. Keep one active profile for the public page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-primary flex items-center justify-center gap-2 !px-4 !py-2 text-sm"
        >
          <FaPlus /> Add director
        </button>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
          <input
            type="text"
            placeholder="Search name or designation…"
            className="input-field !pl-9"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="input-field w-full sm:w-auto sm:max-w-[180px]"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-12 text-center text-gray-400 dark:bg-gray-800">
          No director profile yet. Add the director to show on About Us.
        </div>
      ) : (
        <>
          <div className="card hidden overflow-hidden dark:border-gray-700 dark:bg-gray-800 md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Director</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Designation</th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Status</th>
                    <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-t border-gray-100 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {row.image ? (
                            <img src={resolveMediaUrl(row.image)} alt="" className="h-10 w-10 rounded-full object-cover" />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-xs font-bold text-primary-700">
                              {(row.name || '?').charAt(0)}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-white">{row.name}</div>
                            {row.email && <div className="text-xs text-gray-400">{row.email}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-700 dark:text-gray-200">{row.designation || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.inactive}`}>
                          {formatStatus(row.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button type="button" onClick={() => toggleStatus(row)} className="px-2 text-xs font-semibold text-primary-700 underline">
                          {row.status === 'active' ? 'Hide' : 'Show'}
                        </button>
                        <button type="button" onClick={() => openEdit(row)} className="p-2 text-primary-600 hover:bg-primary-50 rounded" title="Edit"><FaEdit /></button>
                        <button type="button" onClick={() => setDeleteId(row.id)} className="p-2 text-red-500 hover:bg-red-50 rounded" title="Delete"><FaTrash /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3 md:hidden">
            {rows.map((row) => (
              <div key={row.id} className="card p-4 dark:border-gray-700 dark:bg-gray-800">
                <div className="flex items-center gap-3">
                  {row.image ? (
                    <img src={resolveMediaUrl(row.image)} alt="" className="h-12 w-12 rounded-full object-cover" />
                  ) : null}
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">{row.name}</div>
                    <div className="text-xs text-gray-400">{row.designation}</div>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[row.status] || STATUS_STYLES.inactive}`}>
                    {formatStatus(row.status)}
                  </span>
                  <button type="button" onClick={() => openEdit(row)} className="text-xs font-semibold text-primary-700">Edit</button>
                  <button type="button" onClick={() => setDeleteId(row.id)} className="ml-auto text-xs font-semibold text-red-500">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <button disabled={!pagination.hasPrev} onClick={() => setPage(page - 1)} className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40">Prev</button>
          <span className="text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages}</span>
          <button disabled={!pagination.hasNext} onClick={() => setPage(page + 1)} className="btn-outline text-sm !px-3 !py-1.5 disabled:opacity-40">Next</button>
        </div>
      )}

      <Modal
        open={showForm}
        onClose={() => { setShowForm(false); setEditItem(null); }}
        title={editItem ? 'Edit director portfolio' : 'Add director portfolio'}
        subtitle="This profile is shown as a full Director page on About Us."
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <SectionTitle>Profile</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Name <span className="text-rose-500">*</span>
              </label>
              <input
                className={`input-field ${errors.name ? '!border-rose-400' : ''}`}
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="Jane Doe"
                autoFocus
              />
              {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Designation <span className="text-rose-500">*</span>
              </label>
              <input
                className={`input-field ${errors.designation ? '!border-rose-400' : ''}`}
                value={form.designation}
                onChange={(e) => setField('designation', e.target.value)}
                placeholder="Director"
              />
              {errors.designation && <p className="mt-1 text-xs text-rose-500">{errors.designation}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Tagline</label>
              <input
                className="input-field"
                value={form.tagline}
                onChange={(e) => setField('tagline', e.target.value)}
                placeholder="Building future-ready digital enterprises"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Years of experience</label>
              <input
                type="number"
                min="0"
                step="0.5"
                className="input-field"
                value={form.experience_years}
                onChange={(e) => setField('experience_years', e.target.value)}
                placeholder="18"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
              <select className="input-field" value={form.status} onChange={(e) => setField('status', e.target.value)}>
                <option value="active">Active — visible on website</option>
                <option value="inactive">Inactive — hidden</option>
              </select>
            </div>
            <ImageUploadField label="Profile photo" value={form.image} onChange={(v) => setField('image', v)} folder="directors" />
            <ImageUploadField label="Banner image" value={form.banner_image} onChange={(v) => setField('banner_image', v)} folder="directors" />
          </div>

          <SectionTitle>About</SectionTitle>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Short intro</label>
            <textarea
              className="input-field"
              rows={3}
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="A concise introduction shown near the profile header."
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Full biography</label>
            <textarea
              className="input-field"
              rows={6}
              value={form.biography}
              onChange={(e) => setField('biography', e.target.value)}
              placeholder="Detailed professional background, leadership story, and vision."
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Quote</label>
            <input
              className="input-field"
              value={form.quote}
              onChange={(e) => setField('quote', e.target.value)}
              placeholder="A signature quote for the portfolio page"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Specialties / expertise</label>
            <textarea
              className="input-field"
              rows={3}
              value={form.specialtiesText}
              onChange={(e) => setField('specialtiesText', e.target.value)}
              placeholder="One specialty per line, e.g. Digital Transformation"
            />
          </div>

          <SectionTitle>Contact</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
              <input className="input-field" value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="director@appzmakers.com" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
              <input className="input-field" value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="+1 (555) 123-4567" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Location</label>
              <input className="input-field" value={form.location} onChange={(e) => setField('location', e.target.value)} placeholder="Silicon Valley, CA" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Website</label>
              <input className="input-field" value={form.website} onChange={(e) => setField('website', e.target.value)} placeholder="https://appzmakers.com" />
            </div>
          </div>

          <SectionTitle>Social media</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <input className="input-field" value={form.linkedin} onChange={(e) => setField('linkedin', e.target.value)} placeholder="LinkedIn URL" />
            <input className="input-field" value={form.twitter} onChange={(e) => setField('twitter', e.target.value)} placeholder="X / Twitter URL" />
            <input className="input-field" value={form.facebook} onChange={(e) => setField('facebook', e.target.value)} placeholder="Facebook URL" />
            <input className="input-field" value={form.instagram} onChange={(e) => setField('instagram', e.target.value)} placeholder="Instagram URL" />
            <input className="input-field sm:col-span-2" value={form.youtube} onChange={(e) => setField('youtube', e.target.value)} placeholder="YouTube URL" />
          </div>

          <SectionTitle>Education</SectionTitle>
          <RepeatableBlock
            label="Education history"
            rows={form.education}
            onChange={(education) => setField('education', education)}
            emptyRow={EMPTY_EDU}
            addLabel="Add education"
            fields={[
              { name: 'degree', placeholder: 'Degree / qualification' },
              { name: 'institution', placeholder: 'Institution' },
              { name: 'year', placeholder: 'Year' },
              { name: 'description', placeholder: 'Notes (optional)', wide: true },
            ]}
          />

          <SectionTitle>Career</SectionTitle>
          <RepeatableBlock
            label="Professional experience"
            rows={form.experience}
            onChange={(experience) => setField('experience', experience)}
            emptyRow={EMPTY_EXP}
            addLabel="Add role"
            fields={[
              { name: 'title', placeholder: 'Title / role' },
              { name: 'company', placeholder: 'Company' },
              { name: 'period', placeholder: 'Period, e.g. 2018 — Present' },
              { name: 'description', placeholder: 'Highlights (optional)', wide: true },
            ]}
          />

          <SectionTitle>Achievements</SectionTitle>
          <RepeatableBlock
            label="Highlights"
            rows={form.achievements}
            onChange={(achievements) => setField('achievements', achievements)}
            emptyRow={EMPTY_ACH}
            addLabel="Add achievement"
            fields={[
              { name: 'title', placeholder: 'Achievement title' },
              { name: 'year', placeholder: 'Year' },
              { name: 'description', placeholder: 'Details (optional)', wide: true },
            ]}
          />

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saveMutation.isPending}
              className="btn-outline flex-1"
            >
              {saveMutation.isPending ? 'Saving…' : 'Save draft'}
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-primary flex-1">
              {saveMutation.isPending ? 'Saving…' : editItem ? 'Update portfolio' : 'Create portfolio'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteMutation.mutate(deleteId)}
        title="Delete director?"
        message="This will remove the director portfolio from the About Us page."
        confirmLabel="Delete"
        loadingLabel="Deleting…"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
