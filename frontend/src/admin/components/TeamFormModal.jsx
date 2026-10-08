import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FaCheck, FaPlus, FaTimes, FaTrash, FaUserTie, FaUsers, FaBriefcase } from 'react-icons/fa';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';
import TagInput from './TagInput';
import { adminApi } from '../../api/services';
import { COUNTRY_PHONE_OPTIONS, findCountryByCode } from '../../utils/countryOptions';
import {
  buildInternationalPhone,
  parseInternationalPhone,
  sanitizePhoneDigits,
  validateInternationalPhone,
} from '../../utils/internationalPhone';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', desc: 'Visible where teams are shown' },
  { value: 'inactive', label: 'Inactive', desc: 'Hidden until reactivated' },
];

const SECTION_OPTIONS = [
  {
    value: 'executive',
    label: 'Leadership team',
    desc: 'CEO, CTO, managers, and other company leaders on About → Leadership team',
    Icon: FaBriefcase,
  },
  {
    value: 'leadership',
    label: 'Our mentors',
    desc: 'Mentors shown on About → Our mentors',
    Icon: FaUserTie,
  },
  {
    value: 'family',
    label: 'AppZ Family',
    desc: 'Operational teams shown on About → AppZ Family',
    Icon: FaUsers,
  },
];

const EMPTY_FORM = {
  name: '',
  slug: '',
  logo: '',
  lead_name: '',
  lead_position: '',
  lead_image: '',
  description: '',
  mentorship_topics: '',
  email: '',
  phone: '',
  phone_country_code: 'LK',
  phone_local: '',
  location: '',
  website: '',
  linkedin: '',
  twitter: '',
  facebook: '',
  instagram: '',
  youtube: '',
  education: [{ degree: '', institution: '', year: '', description: '' }],
  achievements: [{ title: '', year: '', description: '' }],
  leadership_role: '',
  section: '',
  members: [{ name: '', position: '', image: '' }],
  case_study_ids: [],
  service_ids: [],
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

function topicsToString(value) {
  if (Array.isArray(value)) return value.filter(Boolean).join(', ');
  return String(value || '');
}

const EMPTY_EDU = { degree: '', institution: '', year: '', description: '' };
const EMPTY_ACH = { title: '', year: '', description: '' };

function asRows(value, emptyRow) {
  if (!Array.isArray(value) || !value.length) return [{ ...emptyRow }];
  return value.map((row) => ({ ...emptyRow, ...(row || {}) }));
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
          onClick={() => onChange([...(rows || []), { ...emptyRow }])}
          className="text-xs font-semibold text-primary-700 hover:underline"
        >
          + {addLabel}
        </button>
      </div>
      <div className="space-y-3">
        {(rows || []).map((row, index) => (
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
            {(rows || []).length > 1 && (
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

function FieldLabel({ children, required, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
      {children}
      {required && <span className="ml-0.5 text-rose-500">*</span>}
    </label>
  );
}

/** Dropdown that adds selected options as removable chips. */
function DropdownMultiSelect({
  id,
  label,
  options,
  selectedIds,
  onChange,
  placeholder = 'Select…',
  emptyLabel = 'No options available',
  getLabel = (item) => item.title || item.name,
}) {
  const selected = useMemo(() => {
    const map = new Map(options.map((o) => [o.id, o]));
    return selectedIds.map((sid) => map.get(sid)).filter(Boolean);
  }, [options, selectedIds]);

  const available = useMemo(
    () => options.filter((o) => !selectedIds.includes(o.id)),
    [options, selectedIds]
  );

  const add = (raw) => {
    const idNum = Number(raw);
    if (!idNum || selectedIds.includes(idNum)) return;
    onChange([...selectedIds, idNum]);
  };

  const remove = (idNum) => {
    onChange(selectedIds.filter((x) => x !== idNum));
  };

  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {!options.length ? (
        <p className="text-sm text-gray-500">{emptyLabel}</p>
      ) : (
        <select
          id={id}
          className="input-field"
          value=""
          onChange={(e) => {
            add(e.target.value);
            e.target.value = '';
          }}
        >
          <option value="">{placeholder}</option>
          {available.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {getLabel(opt)}
            </option>
          ))}
        </select>
      )}

      {selected.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selected.map((item) => (
            <span
              key={item.id}
              className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
            >
              <span className="truncate">{getLabel(item)}</span>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="rounded p-0.5 hover:bg-blue-100 dark:hover:bg-blue-900/50"
                title="Remove"
              >
                <FaTimes className="text-[10px]" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function PublishFields({ form, setField }) {
  return (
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

      <div className="mt-4">
        <FieldLabel htmlFor="team-order">Display order</FieldLabel>
        <input
          id="team-order"
          type="number"
          min="0"
          className="input-field"
          value={form.display_order}
          onChange={(e) => setField('display_order', e.target.value)}
        />
      </div>
    </section>
  );
}

export default function TeamFormModal({
  open,
  onClose,
  editItem,
  initialForm,
  onSubmit,
  isPending,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('pick'); // pick | form

  const isEdit = Boolean(editItem);
  const isExecutive = form.section === 'executive';
  const isLeadership = form.section === 'leadership';
  const isPerson = isExecutive || isLeadership;
  const isFamily = form.section === 'family';
  const selectedPhoneCountry = findCountryByCode(form.phone_country_code || 'LK');

  const { data: caseStudiesData } = useQuery({
    queryKey: ['case-studies-options'],
    queryFn: () => adminApi.crud('case-studies').getAll({ page: 1, limit: 100 }),
    enabled: open && isFamily,
  });

  const { data: servicesData } = useQuery({
    queryKey: ['services-title-options'],
    queryFn: () => adminApi.crud('services').getAll({ page: 1, limit: 100 }),
    enabled: open && isFamily,
  });

  const caseStudyOptions = useMemo(
    () =>
      (caseStudiesData?.data || [])
        .filter((c) => c?.id && c?.title)
        .slice()
        .sort((a, b) => String(a.title).localeCompare(String(b.title))),
    [caseStudiesData]
  );

  const serviceOptions = useMemo(
    () =>
      (servicesData?.data || [])
        .filter((s) => s?.id && s?.title)
        .slice()
        .sort((a, b) => String(a.title).localeCompare(String(b.title))),
    [servicesData]
  );

  useEffect(() => {
    if (!open) return;
    const parsedPhone = parseInternationalPhone(
      initialForm?.phone || '',
      COUNTRY_PHONE_OPTIONS
    );
    const next = {
      ...EMPTY_FORM,
      ...(initialForm || {}),
      mentorship_topics: topicsToString(initialForm?.mentorship_topics),
      education: asRows(initialForm?.education, EMPTY_EDU),
      achievements: asRows(initialForm?.achievements, EMPTY_ACH),
      phone_country_code: parsedPhone.countryCode || 'LK',
      phone_local: parsedPhone.localNumber || '',
      members:
        Array.isArray(initialForm?.members) && initialForm.members.length
          ? initialForm.members.map((m) => ({
              id: m.id || null,
              name: m.name || '',
              position: m.position || '',
              image: m.image || '',
            }))
          : [{ name: '', position: '', image: '' }],
      case_study_ids: Array.isArray(initialForm?.case_study_ids)
        ? initialForm.case_study_ids
        : [],
      service_ids: Array.isArray(initialForm?.service_ids) ? initialForm.service_ids : [],
    };
    setForm(next);
    setErrors({});
    setStep(editItem || next.section ? 'form' : 'pick');
  }, [open, initialForm, editItem]);

  const setField = (name, value) => {
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (isPerson && name === 'lead_name') {
        next.name = value;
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

  const pickSection = (section) => {
    setForm((prev) => ({ ...prev, section }));
    setErrors({});
    setStep('form');
  };

  const setMember = (idx, key, value) => {
    setForm((prev) => {
      const members = prev.members.map((m) => ({ ...m }));
      members[idx] = { ...members[idx], [key]: value };
      return { ...prev, members };
    });
  };

  const addMember = () => {
    setForm((prev) => ({
      ...prev,
      members: [...prev.members, { name: '', position: '', image: '' }],
    }));
  };

  const removeMember = (idx) => {
    setForm((prev) => {
      const members = prev.members.filter((_, i) => i !== idx);
      return {
        ...prev,
        members: members.length ? members : [{ name: '', position: '', image: '' }],
      };
    });
  };

  const validate = () => {
    const next = {};

    if (!form.section) {
      next.section = 'Choose Leadership team, Our mentors, or AppZ Family';
      setErrors(next);
      setStep('pick');
      return false;
    }

    if (isPerson) {
      if (!String(form.lead_name || '').trim()) {
        next.lead_name = isExecutive ? 'Name is required' : 'Mentor name is required';
      }
      if (isExecutive) {
        if (!String(form.leadership_role || '').trim()) next.leadership_role = 'Role is required';
      } else if (!String(form.lead_position || '').trim()) {
        next.lead_position = 'Mentor position is required';
      }

      const phoneCountry = findCountryByCode(form.phone_country_code || 'LK');
      const phoneError = validateInternationalPhone(phoneCountry.dialCode, form.phone_local, {
        required: false,
      });
      if (phoneError) next.phone = phoneError;
    } else {
      if (!String(form.name || '').trim()) next.name = 'Team name is required';
      if (!String(form.lead_name || '').trim()) next.lead_name = 'Team lead name is required';
      if (!String(form.lead_position || '').trim()) next.lead_position = 'Lead position is required';

      const validMembers = (form.members || []).filter(
        (m) => String(m.name || '').trim() && String(m.position || '').trim()
      );
      if (!validMembers.length) next.members = 'Add at least one team member with name and position';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const mentorName = String(form.lead_name || '').trim();
    const payload = {
      ...form,
      section: form.section,
      display_order: Number(form.display_order) || 0,
    };

    if (isPerson) {
      const phoneCountry = findCountryByCode(form.phone_country_code || 'LK');
      const internationalPhone = buildInternationalPhone(
        phoneCountry.dialCode,
        form.phone_local
      );

      payload.name = mentorName;
      payload.slug = form.slug || slugify(mentorName);
      payload.lead_name = mentorName;
      payload.lead_position = isExecutive
        ? String(form.leadership_role || '').trim()
        : String(form.lead_position || '').trim();
      payload.lead_image = form.lead_image || '';
      payload.description = form.description || '';
      payload.phone = internationalPhone || '';
      payload.mentorship_topics = isLeadership ? form.mentorship_topics || '' : '';
      payload.leadership_role = isExecutive ? String(form.leadership_role || '').trim() : '';
      payload.logo = '';
      payload.members = [];
      payload.case_study_ids = [];
      payload.service_ids = [];
    } else {
      payload.slug = form.slug || slugify(form.name);
      payload.mentorship_topics = '';
      payload.members = (form.members || [])
        .map((m) => ({
          ...(m.id ? { id: m.id } : {}),
          name: String(m.name || '').trim(),
          position: String(m.position || '').trim(),
          image: m.image || '',
        }))
        .filter((m) => m.name && m.position);
    }

    delete payload.phone_country_code;
    delete payload.phone_local;
    onSubmit(payload);
  };

  const sectionMeta = SECTION_OPTIONS.find((o) => o.value === form.section);
  const title = isEdit
    ? isExecutive
      ? 'Edit leadership member'
      : isLeadership
        ? 'Edit mentor'
        : 'Edit team'
    : isExecutive
      ? 'Add leadership member'
      : isLeadership
        ? 'Add mentor'
        : isFamily
          ? 'Add AppZ Family team'
          : 'Add team';

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      flush
      closeOnBackdrop={false}
      title={title}
      subtitle={
        step === 'pick'
          ? 'Choose where this entry should appear on the About page.'
          : isExecutive
            ? 'Company leader shown on About → Leadership team.'
            : isLeadership
              ? 'Mentor profile shown on About → Our mentors.'
            : 'Team logo, lead, members, case studies, and services.'
      }
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {step === 'pick' && (
            <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
              <h3 className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">
                What are you creating?
              </h3>
              <p className="mb-4 text-xs text-gray-500">
                Pick a section first. The form fields change based on your choice.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {SECTION_OPTIONS.map(({ value, label, desc, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => pickSection(value)}
                    className="flex flex-col items-start gap-3 rounded-2xl border border-gray-200 bg-slate-50/60 p-4 text-left transition hover:border-blue-400 hover:bg-blue-50/50 dark:border-gray-600 dark:bg-gray-900/40 dark:hover:border-blue-500"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm dark:bg-gray-800">
                      <Icon />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                        {label}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-gray-500">{desc}</span>
                    </span>
                  </button>
                ))}
              </div>
              {errors.section && <p className="mt-3 text-xs text-rose-500">{errors.section}</p>}
            </section>
          )}

          {step === 'form' && isPerson && (
            <>
              {!isEdit && (
                <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm dark:border-blue-900 dark:bg-blue-950/30">
                  <span className="font-medium text-blue-800 dark:text-blue-200">
                    Creating for: {sectionMeta?.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep('pick')}
                    className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-300"
                  >
                    Change
                  </button>
                </div>
              )}

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                  {isExecutive ? 'Leadership member' : 'Mentor'}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {isExecutive && (
                    <div className="sm:col-span-2">
                      <FieldLabel required htmlFor="leader-role">Role</FieldLabel>
                      <input
                        id="leader-role"
                        className={`input-field ${errors.leadership_role ? '!border-rose-400' : ''}`}
                        value={form.leadership_role || ''}
                        onChange={(e) => setField('leadership_role', e.target.value)}
                        placeholder="e.g. CEO, CTO, Engineering Manager"
                      />
                      {errors.leadership_role && (
                        <p className="mt-1 text-xs text-rose-500">{errors.leadership_role}</p>
                      )}
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <FieldLabel required htmlFor="mentor-name">{isExecutive ? 'Name' : 'Mentor name'}</FieldLabel>
                    <input
                      id="mentor-name"
                      className={`input-field ${errors.lead_name ? '!border-rose-400' : ''}`}
                      value={form.lead_name}
                      onChange={(e) => setField('lead_name', e.target.value)}
                      placeholder="e.g. Aisha Perera"
                      autoFocus
                    />
                    {errors.lead_name && (
                      <p className="mt-1 text-xs text-rose-500">{errors.lead_name}</p>
                    )}
                  </div>

                  {!isExecutive && (
                  <div className="sm:col-span-2">
                    <FieldLabel required htmlFor="mentor-position">Mentor position</FieldLabel>
                    <input
                      id="mentor-position"
                      className={`input-field ${errors.lead_position ? '!border-rose-400' : ''}`}
                      value={form.lead_position}
                      onChange={(e) => setField('lead_position', e.target.value)}
                      placeholder="e.g. Chief Technology Officer"
                    />
                    {errors.lead_position && (
                      <p className="mt-1 text-xs text-rose-500">{errors.lead_position}</p>
                    )}
                  </div>
                  )}

                  <div className="sm:col-span-2">
                    <ImageUploadField
                      label={isExecutive ? 'Profile photo' : 'Mentor image'}
                      value={form.lead_image}
                      onChange={(v) => setField('lead_image', v)}
                      folder="team"
                      prefix="mentor"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <FieldLabel htmlFor="mentor-message">{isExecutive ? 'About' : 'Mentor message'}</FieldLabel>
                    <textarea
                      id="mentor-message"
                      rows={4}
                      className="input-field resize-y"
                      value={form.description}
                      onChange={(e) => setField('description', e.target.value)}
                      placeholder={
                        isExecutive
                          ? 'Short introduction for this leader'
                          : 'A short message or mentoring philosophy from this mentor'
                      }
                    />
                  </div>

                  {isLeadership && (
                  <div className="sm:col-span-2">
                    <TagInput
                      label="Mentorship topics"
                      value={form.mentorship_topics}
                      onChange={(v) => setField('mentorship_topics', v)}
                      placeholder="Add a topic and press Enter"
                      hint="Examples: Product strategy, Career growth, Cloud architecture"
                    />
                  </div>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Contact details</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel htmlFor="mentor-email">Email</FieldLabel>
                    <input
                      id="mentor-email"
                      type="email"
                      className="input-field"
                      value={form.email}
                      onChange={(e) => setField('email', e.target.value)}
                      placeholder="name@company.com"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <FieldLabel htmlFor="mentor-phone-local">Phone</FieldLabel>
                    <div className="grid gap-2 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                      <select
                        id="mentor-phone-country"
                        className={`input-field ${errors.phone ? '!border-rose-400' : ''}`}
                        value={form.phone_country_code || 'LK'}
                        onChange={(e) => {
                          setForm((prev) => ({
                            ...prev,
                            phone_country_code: e.target.value,
                            phone_local: '',
                          }));
                          if (errors.phone) {
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.phone;
                              return next;
                            });
                          }
                        }}
                        aria-label="Phone country"
                      >
                        {COUNTRY_PHONE_OPTIONS.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.dialCode ? `${c.name} (${c.dialCode})` : c.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-2">
                        {selectedPhoneCountry.dialCode ? (
                          <span className="input-field flex w-24 shrink-0 items-center justify-center bg-gray-50 text-sm font-semibold text-primary-800 dark:bg-gray-900/40">
                            {selectedPhoneCountry.dialCode}
                          </span>
                        ) : null}
                        <input
                          id="mentor-phone-local"
                          type="tel"
                          inputMode="tel"
                          className={`input-field min-w-0 flex-1 ${errors.phone ? '!border-rose-400' : ''}`}
                          value={form.phone_local || ''}
                          onChange={(e) => {
                            setField(
                              'phone_local',
                              sanitizePhoneDigits(e.target.value, {
                                allowLeadingPlus: !selectedPhoneCountry.dialCode,
                              })
                            );
                            if (errors.phone) {
                              setErrors((prev) => {
                                const next = { ...prev };
                                delete next.phone;
                                return next;
                              });
                            }
                          }}
                          placeholder={
                            selectedPhoneCountry.dialCode ? '771234567' : '+14155552671'
                          }
                        />
                      </div>
                    </div>
                    {errors.phone ? (
                      <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>
                    ) : (
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {selectedPhoneCountry.dialCode
                          ? `Digits only. Example: ${selectedPhoneCountry.dialCode}771234567`
                          : 'Enter the full number with country code, e.g. +14155552671'}
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <FieldLabel htmlFor="mentor-location">Location</FieldLabel>
                    <input
                      id="mentor-location"
                      className="input-field"
                      value={form.location}
                      onChange={(e) => setField('location', e.target.value)}
                      placeholder="Colombo, Sri Lanka"
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Social media</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ['website', 'Website', 'https://'],
                    ['linkedin', 'LinkedIn', 'https://linkedin.com/in/'],
                    ['twitter', 'X / Twitter', 'https://x.com/'],
                    ['facebook', 'Facebook', 'https://facebook.com/'],
                    ['instagram', 'Instagram', 'https://instagram.com/'],
                    ['youtube', 'YouTube', 'https://youtube.com/'],
                  ].map(([name, label, placeholder]) => (
                    <div key={name}>
                      <FieldLabel htmlFor={`mentor-${name}`}>{label}</FieldLabel>
                      <input
                        id={`mentor-${name}`}
                        className="input-field"
                        value={form[name] || ''}
                        onChange={(e) => setField(name, e.target.value)}
                        placeholder={placeholder}
                      />
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Education qualification</h3>
                <RepeatableBlock
                  label="Qualifications"
                  rows={form.education}
                  onChange={(education) => setField('education', education)}
                  emptyRow={EMPTY_EDU}
                  addLabel="Add qualification"
                  fields={[
                    { name: 'degree', placeholder: 'Degree / qualification' },
                    { name: 'institution', placeholder: 'Institution' },
                    { name: 'year', placeholder: 'Year' },
                    { name: 'description', placeholder: 'Details (optional)', wide: true },
                  ]}
                />
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Achievements</h3>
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
              </section>

              <PublishFields form={form} setField={setField} />
            </>
          )}

          {step === 'form' && isFamily && (
            <>
              {!isEdit && (
                <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm dark:border-blue-900 dark:bg-blue-950/30">
                  <span className="font-medium text-blue-800 dark:text-blue-200">
                    Creating for: {sectionMeta?.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep('pick')}
                    className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-300"
                  >
                    Change
                  </button>
                </div>
              )}

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Basics</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <FieldLabel required htmlFor="team-name">Team name</FieldLabel>
                    <input
                      id="team-name"
                      className={`input-field ${errors.name ? '!border-rose-400' : ''}`}
                      value={form.name}
                      onChange={(e) => setField('name', e.target.value)}
                      placeholder="e.g. Product Engineering"
                      autoFocus
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <ImageUploadField
                      label="Team logo"
                      value={form.logo}
                      onChange={(v) => setField('logo', v)}
                      folder="team"
                      prefix="team-logo"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <FieldLabel htmlFor="team-desc">Description (optional)</FieldLabel>
                    <textarea
                      id="team-desc"
                      rows={3}
                      className="input-field resize-y"
                      value={form.description}
                      onChange={(e) => setField('description', e.target.value)}
                      placeholder="Short summary of what this team delivers"
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">Team lead</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <FieldLabel required htmlFor="team-lead">Lead name</FieldLabel>
                    <input
                      id="team-lead"
                      className={`input-field ${errors.lead_name ? '!border-rose-400' : ''}`}
                      value={form.lead_name}
                      onChange={(e) => setField('lead_name', e.target.value)}
                      placeholder="e.g. Aisha Perera"
                    />
                    {errors.lead_name && (
                      <p className="mt-1 text-xs text-rose-500">{errors.lead_name}</p>
                    )}
                  </div>
                  <div>
                    <FieldLabel required htmlFor="team-lead-pos">Lead position</FieldLabel>
                    <input
                      id="team-lead-pos"
                      className={`input-field ${errors.lead_position ? '!border-rose-400' : ''}`}
                      value={form.lead_position}
                      onChange={(e) => setField('lead_position', e.target.value)}
                      placeholder="e.g. Engineering Manager"
                    />
                    {errors.lead_position && (
                      <p className="mt-1 text-xs text-rose-500">{errors.lead_position}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <ImageUploadField
                      label="Lead photo"
                      value={form.lead_image}
                      onChange={(v) => setField('lead_image', v)}
                      folder="team"
                      prefix="team-lead"
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Team members</h3>
                    <p className="text-xs text-gray-500">Name, position, and photo for each member.</p>
                  </div>
                  <button
                    type="button"
                    onClick={addMember}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-slate-50 dark:border-gray-600 dark:text-gray-200"
                  >
                    <FaPlus className="text-[10px]" /> Add member
                  </button>
                </div>

                <div className="space-y-4">
                  {form.members.map((member, idx) => (
                    <div
                      key={member.id || idx}
                      className="rounded-xl border border-gray-100 bg-slate-50/50 p-3 dark:border-gray-700 dark:bg-gray-900/30"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-gray-400">Member #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeMember(idx)}
                          className="rounded-xl p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                          title="Remove member"
                        >
                          <FaTrash />
                        </button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <FieldLabel required htmlFor={`member-name-${idx}`}>Name</FieldLabel>
                          <input
                            id={`member-name-${idx}`}
                            className="input-field"
                            value={member.name}
                            onChange={(e) => setMember(idx, 'name', e.target.value)}
                            placeholder="Member name"
                          />
                        </div>
                        <div>
                          <FieldLabel required htmlFor={`member-pos-${idx}`}>Position</FieldLabel>
                          <input
                            id={`member-pos-${idx}`}
                            className="input-field"
                            value={member.position}
                            onChange={(e) => setMember(idx, 'position', e.target.value)}
                            placeholder="e.g. Frontend Engineer"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <ImageUploadField
                            label="Member photo"
                            value={member.image || ''}
                            onChange={(v) => setMember(idx, 'image', v)}
                            folder="team"
                            prefix={`member-${idx + 1}`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {errors.members && <p className="mt-2 text-xs text-rose-500">{errors.members}</p>}
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5 dark:border-gray-700 dark:bg-gray-800/60">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                  Case studies & services
                </h3>
                <div className="space-y-5">
                  <DropdownMultiSelect
                    id="team-case-studies"
                    label="Completed case studies"
                    options={caseStudyOptions}
                    selectedIds={form.case_study_ids}
                    onChange={(ids) => setField('case_study_ids', ids)}
                    placeholder="Select a case study…"
                    emptyLabel="No case studies available yet. Create case studies first."
                    getLabel={(c) => c.title}
                  />
                  <DropdownMultiSelect
                    id="team-services"
                    label="Team services"
                    options={serviceOptions}
                    selectedIds={form.service_ids}
                    onChange={(ids) => setField('service_ids', ids)}
                    placeholder="Select a service…"
                    emptyLabel="No services available yet. Create services first."
                    getLabel={(s) => s.title}
                  />
                </div>
              </section>

              <PublishFields form={form} setField={setField} />
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-gray-100 bg-white px-4 py-3 sm:px-6 dark:border-gray-700 dark:bg-gray-800">
          {step === 'form' && !isEdit && (
            <button type="button" onClick={() => setStep('pick')} className="btn-outline !py-2 !px-4 text-sm">
              Back
            </button>
          )}
          {step === 'form' && (
            <button type="submit" disabled={isPending} className="btn-primary !py-2 !px-5 text-sm">
              {isPending
                ? 'Saving…'
                : isEdit
                  ? 'Save changes'
                  : isExecutive
                    ? 'Create leadership member'
                    : isLeadership
                      ? 'Create mentor'
                      : 'Create team'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
