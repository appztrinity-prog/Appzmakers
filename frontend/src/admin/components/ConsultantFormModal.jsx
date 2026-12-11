import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FaCalendarDays,
  FaClock,
  FaPlus,
  FaTrash,
  FaCopy,
  FaUser,
  FaPen,
  FaCheck,
  FaXmark,
} from 'react-icons/fa6';
import Modal from './Modal';
import ImageUploadField from './ImageUploadField';
import CreatableSelect from './CreatableSelect';
import { adminApi, publicApi } from '../../api/services';

const DAYS = [
  { key: 'monday', label: 'Monday', short: 'Mon' },
  { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { key: 'thursday', label: 'Thursday', short: 'Thu' },
  { key: 'friday', label: 'Friday', short: 'Fri' },
  { key: 'saturday', label: 'Saturday', short: 'Sat' },
  { key: 'sunday', label: 'Sunday', short: 'Sun' },
];

// No default times pre-filled: all days start with an empty slot list
const EMPTY_SCHEDULE = {
  monday: { enabled: true, slots: [] },
  tuesday: { enabled: true, slots: [] },
  wednesday: { enabled: true, slots: [] },
  thursday: { enabled: true, slots: [] },
  friday: { enabled: true, slots: [] },
  saturday: { enabled: false, slots: [] },
  sunday: { enabled: false, slots: [] },
};

function formatSlotTime(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = String(timeStr).split(':');
  let h = parseInt(hStr, 10);
  if (isNaN(h)) return timeStr;
  const m = mStr || '00';
  const ampm = h >= 12 ? 'PM' : 'AM';
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
}

const EMPTY_FORM = {
  managerName: '',
  countryName: '',
  countryId: '',
  designation: '',
  email: '',
  phone: '',
  whatsappNumber: '',
  googleCalendarEmail: '',
  profileImage: '',
  isActive: true,
  availableSchedule: EMPTY_SCHEDULE,
};

export default function ConsultantFormModal({
  open,
  onClose,
  editItem,
  onSubmit,
  isPending,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [activeDayTab, setActiveDayTab] = useState('monday');
  const [newSlotTime, setNewSlotTime] = useState('');
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingTime, setEditingTime] = useState('');
  const [slotError, setSlotError] = useState('');
  const [errors, setErrors] = useState({});

  const queryClient = useQueryClient();
  const [customCountries, setCustomCountries] = useState(() => {
    try {
      const stored = localStorage.getItem('appz_custom_countries');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Query countries for dropdown
  const { data: countriesRes } = useQuery({
    queryKey: ['admin-countries-list'],
    queryFn: () => publicApi.getCountries({ limit: 150 }),
    staleTime: 5 * 60 * 1000,
  });

  const countries = countriesRes?.data || [];

  const countryOptions = useMemo(() => {
    const map = new Map();
    (countriesRes?.data || []).forEach((c) => {
      if (c.countryName && typeof c.countryName === 'string') {
        const trimmed = c.countryName.trim();
        const lower = trimmed.toLowerCase();
        const hasManagers = (c.managers && c.managers.length > 0) || (c.managerCount > 0);
        map.set(lower, {
          value: trimmed,
          label: c.countryCode ? `${trimmed} (${c.countryCode})` : trimmed,
          countryName: trimmed,
          countryId: c.id,
          isDeletable: !hasManagers,
        });
      }
    });

    customCountries.forEach((name) => {
      if (name && typeof name === 'string' && name.trim()) {
        const trimmed = name.trim();
        const lower = trimmed.toLowerCase();
        if (!map.has(lower)) {
          map.set(lower, {
            value: trimmed,
            label: trimmed,
            countryName: trimmed,
            isDeletable: true,
          });
        }
      }
    });

    return Array.from(map.values()).sort((a, b) => a.countryName.localeCompare(b.countryName));
  }, [countriesRes, customCountries]);

  const handleSelectCountry = (selectedName) => {
    if (!selectedName) {
      setForm((prev) => ({ ...prev, countryName: '', countryId: '' }));
      return;
    }
    const trimmed = selectedName.trim();
    const found = (countriesRes?.data || []).find(
      (c) => (c.countryName || '').trim().toLowerCase() === trimmed.toLowerCase()
    );
    setForm((prev) => ({
      ...prev,
      countryName: trimmed,
      countryId: found ? found.id : '',
    }));

    if (!customCountries.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      const updated = [...customCountries, trimmed];
      setCustomCountries(updated);
      try {
        localStorage.setItem('appz_custom_countries', JSON.stringify(updated));
      } catch (e) {
        /* ignore */
      }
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

    if (form.countryName && form.countryName.toLowerCase() === oldVal.toLowerCase()) {
      setForm((prev) => ({ ...prev, countryName: trimmed }));
    }
  };

  const handleDeleteCountry = async (opt) => {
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
    if (form.countryName && form.countryName.toLowerCase() === opt.value.toLowerCase()) {
      setForm((prev) => ({ ...prev, countryName: '', countryId: '' }));
    }
  };

  useEffect(() => {
    if (open) {
      if (editItem) {
        let parsedSchedule = EMPTY_SCHEDULE;
        const rawSchedule = editItem.availableSchedule || editItem.available_schedule;
        if (rawSchedule) {
          try {
            parsedSchedule = typeof rawSchedule === 'string' ? JSON.parse(rawSchedule) : rawSchedule;
          } catch {
            parsedSchedule = EMPTY_SCHEDULE;
          }
        }

        const mergedSchedule = {};
        DAYS.forEach(({ key }) => {
          if (parsedSchedule?.[key]) {
            mergedSchedule[key] = {
              enabled: Boolean(parsedSchedule[key].enabled),
              slots: Array.isArray(parsedSchedule[key].slots) ? [...parsedSchedule[key].slots].sort() : [],
            };
          } else {
            mergedSchedule[key] = { enabled: false, slots: [] };
          }
        });

        setForm({
          managerName: editItem.managerName || editItem.manager_name || '',
          countryName: editItem.country?.countryName || editItem.country_name || '',
          countryId: editItem.countryId || editItem.country_id || '',
          designation: editItem.designation || '',
          email: editItem.email || '',
          phone: editItem.phone || '',
          whatsappNumber: editItem.whatsappNumber || editItem.whatsapp_number || '',
          googleCalendarEmail: editItem.googleCalendarEmail || editItem.google_calendar_email || '',
          profileImage: editItem.profileImage || editItem.profile_image || '',
          isActive: editItem.isActive !== undefined ? Boolean(editItem.isActive) : editItem.status === 'active',
          availableSchedule: mergedSchedule,
        });
      } else {
        setForm(EMPTY_FORM);
      }
      setErrors({});
      setSlotError('');
      setEditingIndex(null);
      setEditingTime('');
      setNewSlotTime('');
      setActiveDayTab('monday');
    }
  }, [open, editItem]);

  const currentDayConfig = form.availableSchedule?.[activeDayTab] || { enabled: false, slots: [] };

  const handleToggleDayEnabled = () => {
    setForm((prev) => {
      const schedule = { ...prev.availableSchedule };
      const current = schedule[activeDayTab] || { enabled: false, slots: [] };
      schedule[activeDayTab] = {
        ...current,
        enabled: !current.enabled,
      };
      return { ...prev, availableSchedule: schedule };
    });
  };

  // Add custom time slot
  const handleAddSlot = (e) => {
    if (e) e.preventDefault();
    setSlotError('');

    if (!newSlotTime || !newSlotTime.trim()) {
      setSlotError('Please choose a valid time.');
      return;
    }

    const formatted = newSlotTime.trim().slice(0, 5); // ensure HH:mm
    const currentSlots = currentDayConfig.slots || [];

    if (currentSlots.includes(formatted)) {
      setSlotError(`Timeslot ${formatSlotTime(formatted)} (${formatted}) is already added for this day.`);
      return;
    }

    const updatedSlots = [...currentSlots, formatted].sort();

    setForm((prev) => {
      const schedule = { ...prev.availableSchedule };
      schedule[activeDayTab] = {
        enabled: true, // auto-enable day when a slot is added
        slots: updatedSlots,
      };
      return { ...prev, availableSchedule: schedule };
    });

    setNewSlotTime('');
    setSlotError('');
  };

  // Start editing a slot
  const handleStartEdit = (index, slot) => {
    setEditingIndex(index);
    setEditingTime(slot);
    setSlotError('');
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingTime('');
    setSlotError('');
  };

  // Save edited slot
  const handleSaveEdit = (index) => {
    if (!editingTime || !editingTime.trim()) {
      setSlotError('Please choose a valid time.');
      return;
    }

    const formatted = editingTime.trim().slice(0, 5);
    const currentSlots = currentDayConfig.slots || [];

    // Check if slot already exists at a different index
    const exists = currentSlots.some((s, idx) => idx !== index && s === formatted);
    if (exists) {
      setSlotError(`Timeslot ${formatSlotTime(formatted)} (${formatted}) already exists for this day.`);
      return;
    }

    const updatedSlots = [...currentSlots];
    updatedSlots[index] = formatted;
    updatedSlots.sort();

    setForm((prev) => {
      const schedule = { ...prev.availableSchedule };
      schedule[activeDayTab] = {
        ...currentDayConfig,
        slots: updatedSlots,
      };
      return { ...prev, availableSchedule: schedule };
    });

    setEditingIndex(null);
    setEditingTime('');
    setSlotError('');
  };

  // Delete a slot
  const handleDeleteSlot = (index) => {
    const currentSlots = currentDayConfig.slots || [];
    const updatedSlots = currentSlots.filter((_, idx) => idx !== index);

    setForm((prev) => {
      const schedule = { ...prev.availableSchedule };
      schedule[activeDayTab] = {
        ...currentDayConfig,
        slots: updatedSlots,
      };
      return { ...prev, availableSchedule: schedule };
    });

    if (editingIndex === index) {
      setEditingIndex(null);
      setEditingTime('');
    }
  };

  // Clear all slots for this day
  const handleClearAllSlots = () => {
    setForm((prev) => {
      const schedule = { ...prev.availableSchedule };
      schedule[activeDayTab] = {
        ...currentDayConfig,
        slots: [],
      };
      return { ...prev, availableSchedule: schedule };
    });
    setEditingIndex(null);
    setEditingTime('');
  };

  // Replicate to Weekdays
  const handleCopyDayToWeekdays = () => {
    setForm((prev) => {
      const source = prev.availableSchedule?.[activeDayTab] || { enabled: true, slots: [] };
      const schedule = { ...prev.availableSchedule };
      ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].forEach((k) => {
        schedule[k] = {
          enabled: source.enabled,
          slots: [...source.slots],
        };
      });
      return { ...prev, availableSchedule: schedule };
    });
  };

  // Replicate to all 7 days
  const handleCopyDayToAll = () => {
    setForm((prev) => {
      const source = prev.availableSchedule?.[activeDayTab] || { enabled: true, slots: [] };
      const schedule = { ...prev.availableSchedule };
      DAYS.forEach(({ key }) => {
        schedule[key] = {
          enabled: source.enabled,
          slots: [...source.slots],
        };
      });
      return { ...prev, availableSchedule: schedule };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!form.managerName.trim()) newErrors.managerName = 'Consultant name is required';
    if (!form.email.trim()) newErrors.email = 'Email is required';
    if (!form.countryName.trim() && !form.countryId) newErrors.countryName = 'Country is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // If user selected a time in the input and clicked submit without clicking "Add Timeslot", auto-add it
    let finalSchedule = { ...form.availableSchedule };
    if (newSlotTime && newSlotTime.trim()) {
      const formatted = newSlotTime.trim().slice(0, 5);
      const activeDay = finalSchedule[activeDayTab] || { enabled: true, slots: [] };
      const currentSlots = activeDay.slots || [];
      if (!currentSlots.includes(formatted)) {
        finalSchedule[activeDayTab] = {
          enabled: true,
          slots: [...currentSlots, formatted].sort(),
        };
      }
    }

    const payload = {
      managerName: form.managerName.trim(),
      countryName: form.countryName.trim(),
      countryId: form.countryId ? parseInt(form.countryId, 10) : undefined,
      designation: form.designation.trim() || null,
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim() || null,
      whatsappNumber: form.whatsappNumber.trim() || null,
      googleCalendarEmail: form.googleCalendarEmail.trim().toLowerCase() || null,
      profileImage: form.profileImage || null,
      isActive: Boolean(form.isActive),
      availableSchedule: finalSchedule,
    };

    onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={editItem ? `Edit Consultant: ${editItem.managerName || editItem.manager_name}` : 'Add New Consultant'}
      subtitle="Configure consultant credentials, contact details, and custom 7-day consultation available times."
    >
      <form onSubmit={handleSubmit} className="flex flex-col h-full max-h-[84vh]">
        <div className="overflow-y-auto px-6 py-5 space-y-7 flex-1">
          {/* SECTION 1: CONSULTANT INFORMATION */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-primary-700 dark:text-primary-400 mb-4 flex items-center gap-2">
              <FaUser className="text-primary-600" /> Consultant Profile Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.managerName}
                  onChange={(e) => setForm((p) => ({ ...p, managerName: e.target.value }))}
                  placeholder="e.g. Sarah Jenkins"
                  className="input-field text-sm w-full"
                />
                {errors.managerName && (
                  <p className="text-xs text-rose-500 mt-1">{errors.managerName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Designation / Role
                </label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
                  placeholder="e.g. Lead Enterprise Architect"
                  className="input-field text-sm w-full"
                />
              </div>

              <div>
                <CreatableSelect
                  id="consultant-country"
                  label="Assigned Country"
                  required
                  value={form.countryName}
                  onChange={handleSelectCountry}
                  options={countryOptions}
                  onEditOption={handleEditCountry}
                  onDeleteOption={handleDeleteCountry}
                  placeholder="Select or type country..."
                  newOptionPrompt="Add new country"
                  error={errors.countryName}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="e.g. consultant@appzmakers.com"
                  className="input-field text-sm w-full"
                />
                {errors.email && (
                  <p className="text-xs text-rose-500 mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="e.g. +1 555 123 4567"
                  className="input-field text-sm w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                  placeholder="e.g. +1 555 123 4567"
                  className="input-field text-sm w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Google Calendar Email
                </label>
                <input
                  type="email"
                  value={form.googleCalendarEmail}
                  onChange={(e) => setForm((p) => ({ ...p, googleCalendarEmail: e.target.value }))}
                  placeholder="e.g. calendar@appzmakers.com"
                  className="input-field text-sm w-full"
                />
              </div>

              <div className="flex items-center gap-3 pt-6">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                  {form.isActive ? 'Active Consultant (Visible to clients)' : 'Inactive (Hidden)'}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <ImageUploadField
                label="Profile Picture / Avatar"
                value={form.profileImage}
                onChange={(val) => setForm((p) => ({ ...p, profileImage: val }))}
                folder="consultants"
                prefix="avatar"
                hint="Upload a professional headshot (square aspect ratio recommended)."
              />
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
            {/* SECTION 2: 7-DAY SCHEDULE CONFIGURATION */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-primary-700 dark:text-primary-400 flex items-center gap-2">
                  <FaCalendarDays className="text-primary-600" /> 7-Day Live Availability Timeslots
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Add custom time slots for each day. Clients booking this consultant can only choose timeslots added here.
                </p>
              </div>
            </div>

            {/* 7-DAY SELECTOR TABS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2 mb-5">
              {DAYS.map(({ key, label, short }) => {
                const dayCfg = form.availableSchedule?.[key] || { enabled: false, slots: [] };
                const isSelected = activeDayTab === key;
                const isEnabled = Boolean(dayCfg.enabled);
                const slotCount = dayCfg.slots?.length || 0;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setActiveDayTab(key);
                      setEditingIndex(null);
                      setEditingTime('');
                      setSlotError('');
                    }}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm ring-2 ring-primary-500/20'
                        : isEnabled && slotCount > 0
                        ? 'border-primary-200 dark:border-primary-800/60 bg-primary-50/50 dark:bg-primary-950/30 text-slate-800 dark:text-gray-200 hover:border-primary-300'
                        : isEnabled
                        ? 'border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:border-primary-300'
                        : 'border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-gray-800/40 text-slate-400 opacity-60'
                    }`}
                  >
                    <span className="text-xs font-bold">{short}</span>
                    <span
                      className={`text-[10px] mt-1 font-semibold px-1.5 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : !isEnabled
                          ? 'bg-gray-200 text-gray-500 dark:bg-gray-700'
                          : slotCount > 0
                          ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300 font-bold'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                      }`}
                    >
                      {!isEnabled ? 'Off' : slotCount > 0 ? `${slotCount} slots` : '0 slots'}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* CURRENT SELECTED DAY CARD */}
            <div className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-slate-50/70 dark:bg-gray-800/60 p-5 space-y-5">
              {/* Day Header with Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-primary-100 dark:bg-primary-950/50 flex items-center justify-center text-primary-600">
                    <FaClock className="text-sm" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white capitalize">
                      {DAYS.find((d) => d.key === activeDayTab)?.label} Schedule
                    </h4>
                    <p className="text-xs text-gray-500">
                      {currentDayConfig.enabled
                        ? `${currentDayConfig.slots?.length || 0} custom timeslot(s) added`
                        : 'Consultant is off on this day'}
                    </p>
                  </div>
                </div>

                {/* Day status toggle */}
                <div className="flex items-center gap-2">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(currentDayConfig.enabled)}
                      onChange={handleToggleDayEnabled}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    {currentDayConfig.enabled ? 'Day Active' : 'Mark as Day Off'}
                  </span>
                </div>
              </div>

              {currentDayConfig.enabled ? (
                <>
                  {/* ADD CUSTOM TIMESLOT SECTION */}
                  <div className="rounded-xl border border-primary-200/70 dark:border-primary-800/60 bg-white dark:bg-gray-800 p-4 shadow-sm">
                    <label className="block text-xs font-bold uppercase tracking-wider text-primary-800 dark:text-primary-300 mb-2">
                      Add Custom Timeslot for {DAYS.find((d) => d.key === activeDayTab)?.label}:
                    </label>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="relative">
                        <input
                          type="time"
                          value={newSlotTime}
                          onChange={(e) => {
                            setNewSlotTime(e.target.value);
                            setSlotError('');
                          }}
                          className="input-field text-sm font-semibold !py-2 !px-3 min-w-[140px]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={handleAddSlot}
                        className="btn-primary text-xs !py-2 !px-4 flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <FaPlus className="text-[11px]" /> Add Timeslot
                      </button>

                      {/* Quick helper shortcuts */}
                      <div className="flex flex-wrap items-center gap-1 text-xs text-slate-500 pl-2">
                        <span className="text-[11px] text-gray-400 mr-1">Suggestions:</span>
                        {['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setNewSlotTime(s)}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-gray-700 hover:bg-primary-100 dark:hover:bg-primary-950/50 hover:text-primary-700 text-[11px] font-medium text-slate-600 dark:text-gray-300 cursor-pointer transition-colors"
                          >
                            {formatSlotTime(s)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {slotError && (
                      <p className="text-xs text-rose-500 font-medium mt-2">{slotError}</p>
                    )}
                  </div>

                  {/* ALL ADDED TIMESLOTS LIST WITH EDIT & DELETE */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                          Added Timeslots ({currentDayConfig.slots?.length || 0})
                        </h5>
                        <span className="text-[11px] text-gray-400">
                          (Click edit or delete to manage each slot)
                        </span>
                      </div>

                      {currentDayConfig.slots?.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearAllSlots}
                          className="text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer transition-colors"
                        >
                          Clear All Slots
                        </button>
                      )}
                    </div>

                    {currentDayConfig.slots && currentDayConfig.slots.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                        {currentDayConfig.slots.map((slot, index) => {
                          const isEditing = editingIndex === index;

                          return (
                            <div
                              key={`${slot}-${index}`}
                              className={`rounded-xl border p-2.5 flex items-center justify-between transition-all ${
                                isEditing
                                  ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/40 ring-2 ring-primary-400/30'
                                  : 'border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:border-primary-300'
                              }`}
                            >
                              {isEditing ? (
                                <div className="flex items-center gap-1.5 w-full">
                                  <input
                                    type="time"
                                    value={editingTime}
                                    onChange={(e) => setEditingTime(e.target.value)}
                                    className="input-field text-xs !py-1 !px-2 flex-1"
                                    autoFocus
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveEdit(index)}
                                    className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-colors"
                                    title="Save timeslot"
                                  >
                                    <FaCheck className="text-xs" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="p-1.5 rounded-lg bg-slate-200 dark:bg-gray-700 hover:bg-slate-300 text-slate-700 dark:text-gray-300 cursor-pointer transition-colors"
                                    title="Cancel"
                                  >
                                    <FaXmark className="text-xs" />
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-center gap-2">
                                    <div className="h-7 w-7 rounded-lg bg-primary-100/70 dark:bg-primary-950/60 flex items-center justify-center text-primary-600">
                                      <FaClock className="text-xs" />
                                    </div>
                                    <div>
                                      <span className="text-xs font-bold text-gray-900 dark:text-white block">
                                        {formatSlotTime(slot)}
                                      </span>
                                      <span className="text-[10px] text-gray-400 font-mono">
                                        {slot}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => handleStartEdit(index, slot)}
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/50 cursor-pointer transition-colors"
                                      title="Edit this timeslot"
                                    >
                                      <FaPen className="text-[11px]" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSlot(index)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors"
                                      title="Delete this timeslot"
                                    >
                                      <FaTrash className="text-[11px]" />
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-6 text-center text-xs text-gray-500 bg-white/50 dark:bg-gray-800/40">
                        <p className="font-semibold text-gray-700 dark:text-gray-300">
                          No timeslots added for {DAYS.find((d) => d.key === activeDayTab)?.label} yet.
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1">
                          Use the "Add Custom Timeslot" input above to add consultation booking hours.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* REPLICATE ACTIONS BAR */}
                  <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-xs">
                    <span className="text-gray-500 font-medium">Replicate:</span>
                    <button
                      type="button"
                      onClick={handleCopyDayToWeekdays}
                      disabled={!currentDayConfig.slots?.length}
                      className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-800 font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <FaCopy className="text-[10px]" /> Copy this day's timeslots to Weekdays (Mon–Fri)
                    </button>
                    <span className="text-gray-300">·</span>
                    <button
                      type="button"
                      onClick={handleCopyDayToAll}
                      disabled={!currentDayConfig.slots?.length}
                      className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-800 font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <FaCopy className="text-[10px]" /> Copy to all 7 days
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-8 text-center text-sm text-gray-500">
                  <p className="font-semibold text-gray-700 dark:text-gray-300">
                    This day is currently marked as a Day Off.
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Clients will not see this day as available for consultation bookings.
                  </p>
                  <button
                    type="button"
                    onClick={handleToggleDayEnabled}
                    className="mt-3 btn-outline text-xs !py-1.5 !px-3 font-semibold text-primary-600 cursor-pointer"
                  >
                    Enable Bookings for this Day
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="btn-outline text-sm !py-2 !px-4"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="btn-primary text-sm !py-2 !px-5 flex items-center gap-2"
          >
            {isPending ? 'Saving...' : editItem ? 'Update Consultant' : 'Create Consultant'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
