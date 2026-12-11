import { useEffect, useState, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FaArrowLeft,
  FaArrowRight,
  FaCalendarCheck,
  FaCalendarDays,
  FaCheck,
  FaClock,
  FaEnvelope,
  FaLocationDot,
  FaPhone,
  FaShieldHalved,
  FaUserTie,
  FaVideo,
  FaGlobe,
  FaCircleCheck,
} from 'react-icons/fa6';
import { publicApi, homeApi } from '../api/services';
import { formatSettingsAddress, normalizePublicSettings } from '../api/mappers';
import { getApiErrorMessage, isValidEmail, EMAIL_HELP } from '../utils/apiError';
import { COUNTRY_PHONE_OPTIONS, findCountryByCode } from '../utils/countryOptions';
import {
  buildInternationalPhone,
  sanitizePhoneDigits,
  validateInternationalPhone,
} from '../utils/internationalPhone';
import { resolveMediaUrl } from '../utils/mediaUrl';
import HumanVerification from '../components/ui/HumanVerification';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const STEPS = [
  {
    icon: FaUserTie,
    title: 'Select your preferred consultant',
    text: 'Choose an expert consultant in your region and view their live 7-day schedule.',
  },
  {
    icon: FaCalendarCheck,
    title: 'Pick an open time slot',
    text: 'Select an available 30-minute window for your free strategy session.',
  },
  {
    icon: FaVideo,
    title: 'Meet on Google Meet',
    text: 'Join the video call directly to discuss scope, timeline, and next steps with no obligation.',
  },
];

export default function ConsultationPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submittedFirstName, setSubmittedFirstName] = useState('');
  const [countries, setCountries] = useState([]);
  const [consultants, setConsultants] = useState([]);
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [countryFilter, setCountryFilter] = useState('ALL');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('LK');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [turnstileToken, setTurnstileToken] = useState('');
  const navigate = useNavigate();
  const turnstileRef = useRef(null);
  const scheduleSectionRef = useRef(null);
  const bookingFormRef = useRef(null);

  const handleGoBackPage = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleBackToConsultants = () => {
    setSelectedConsultant(null);
    setSelectedDate('');
    setSelectedTime('');
    setSuccess(false);
    setFieldErrors({});
  };

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);
  const companyName = settings.companyName || 'AppZ Makers';
  const phone = settings.phone;
  const contactEmail = settings.email;
  const normalizedPhone = phone ? String(phone).replace(/[^\d+]/g, '') : '';
  const formattedAddress = formatSettingsAddress(settings);
  const heroBannerSrc =
    resolveMediaUrl(settings?.pageBanners?.consultation) ||
    resolveMediaUrl(settings?.pageBanners?.contact);

  const selectedPhoneCountry = findCountryByCode(phoneCountryCode);
  const phonePlaceholder = selectedPhoneCountry.dialCode ? '771234567' : '+14155552671';

  const { register, handleSubmit, reset, setValue } = useForm({
    defaultValues: {
      preferredTime: '10:00',
      preferredLanguage: 'en',
      countryId: '',
      name: '',
      email: '',
      business: '',
      preferredDate: '',
      message: '',
    },
  });

  // Fetch active countries
  useEffect(() => {
    publicApi
      .getCountries({ limit: 100 })
      .then((res) => setCountries(res.data || []))
      .catch(() => setCountries([]));
  }, []);

  // Fetch active consultants
  useEffect(() => {
    publicApi
      .getConsultants()
      .then((res) => {
        const list = res.data || [];
        setConsultants(list);
      })
      .catch(() => setConsultants([]));
  }, []);

  // Query 7-day availability for the selected consultant
  const { data: availabilityRes, isLoading: loadingAvailability } = useQuery({
    queryKey: ['consultant-availability', selectedConsultant?.id],
    queryFn: () =>
      selectedConsultant
        ? publicApi.getConsultantAvailability({ managerId: selectedConsultant.id, days: 7 })
        : Promise.resolve({ data: null }),
    enabled: Boolean(selectedConsultant?.id),
    staleTime: 60 * 1000,
  });

  const availabilityDays = useMemo(
    () => availabilityRes?.data?.days || [],
    [availabilityRes]
  );

  // Set default selected date when availability days arrive (keep time empty until user picks an available slot)
  useEffect(() => {
    if (!availabilityDays.length) return;

    const dayWithSlots = availabilityDays.find((d) => d.availableCount > 0) || availabilityDays[0];
    const firstDate = dayWithSlots?.date || availabilityDays[0]?.date;
    setSelectedDate(firstDate);
    setValue('preferredDate', firstDate);
    setSelectedTime('');
    setValue('preferredTime', '');

    if (selectedConsultant?.countryId) {
      setValue('countryId', String(selectedConsultant.countryId));
    }
  }, [availabilityDays, selectedConsultant, setValue]);

  const activeDayObj = useMemo(
    () => availabilityDays.find((d) => d.date === selectedDate) || availabilityDays[0],
    [availabilityDays, selectedDate]
  );

  const filteredConsultants = useMemo(() => {
    if (countryFilter === 'ALL') return consultants;
    return consultants.filter((c) => String(c.countryId) === String(countryFilter));
  }, [consultants, countryFilter]);

  const handleSelectConsultant = (consultant) => {
    setSelectedConsultant(consultant);
    setSuccess(false);
    setSelectedDate('');
    setSelectedTime('');
    if (consultant.countryId) {
      setValue('countryId', String(consultant.countryId));
    }
    // Scroll down to this consultant's available times
    setTimeout(() => {
      scheduleSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
  };

  const handleSelectDay = (dateStr) => {
    setSelectedDate(dateStr);
    setValue('preferredDate', dateStr);
    setSelectedTime('');
    setValue('preferredTime', '');
  };

  const handleSelectTimeSlot = (slot) => {
    if (!slot.available) return;
    setSelectedTime(slot.time);
    setValue('preferredTime', slot.time);

    // Scroll smoothly to form fields
    setTimeout(() => {
      bookingFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const handlePhoneCountryChange = (code) => {
    setPhoneCountryCode(code);
    setPhoneLocal('');
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.phone;
      return next;
    });
  };

  const validate = (data) => {
    const errors = {};
    const name = String(data.name || '').trim();
    if (!name) errors.name = 'Please enter your name.';
    else if (name.length < 2) errors.name = 'Name must be at least 2 characters.';

    const email = String(data.email || '').trim();
    if (!email) errors.email = 'Please enter your email.';
    else if (!isValidEmail(email)) errors.email = EMAIL_HELP;

    const phoneError = validateInternationalPhone(selectedPhoneCountry.dialCode, phoneLocal);
    if (phoneError) errors.phone = phoneError;

    const countryVal = data.countryId || selectedConsultant?.countryId;
    if (!countryVal) errors.countryId = 'Please select a consultant country.';

    const dateVal = data.preferredDate || selectedDate;
    if (!dateVal) errors.preferredDate = 'Please choose a preferred date.';

    const timeVal = data.preferredTime || selectedTime;
    if (!timeVal) errors.preferredTime = 'Please choose a preferred time.';

    return errors;
  };

  const onSubmit = async (data) => {
    const errors = validate(data);
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      toast.error(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    const internationalPhone = buildInternationalPhone(
      selectedPhoneCountry.dialCode,
      phoneLocal
    );

    const countryVal = Number(data.countryId || selectedConsultant?.countryId || countries[0]?.id);
    const dateVal = data.preferredDate || selectedDate;
    const timeVal = data.preferredTime || selectedTime;

    setLoading(true);
    try {
      await publicApi.submitConsultation({
        fullName: data.name.trim(),
        email: data.email.trim(),
        phone: internationalPhone,
        companyName: data.business?.trim() || '',
        countryId: countryVal,
        managerId: selectedConsultant?.id || undefined,
        preferredDate: dateVal,
        preferredTime: timeVal,
        preferredLanguage: data.preferredLanguage || 'en',
        projectDescription: data.message?.trim() || '',
        meetingPlatform: 'google_meet',
        customerTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        turnstileToken,
      });
      setSubmittedFirstName(data.name.trim().split(/\s+/)[0] || '');
      setSuccess(true);
      toast.success('Consultation request submitted!');
      reset();
      setPhoneCountryCode('LK');
      setPhoneLocal('');
      setTurnstileToken('');
      turnstileRef.current?.reset();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Something went wrong. Please try again.'));
      turnstileRef.current?.reset();
      setTurnstileToken('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Book a Consultation | {companyName}</title>
        <meta
          name="description"
          content={`Book a free consultation with ${companyName}. Choose an expert consultant, view 7-day live availability, and get a clear technology roadmap.`}
        />
      </Helmet>

      {/* Hero Banner */}
      <section className="relative flex w-full items-center overflow-hidden bg-[#0c2e8a] lg:h-[450px]">
        {/* Decorative Chevron Pattern Background */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px',
          }}
        />

        {/* Glow Effect */}
        <div className="pointer-events-none absolute top-1/2 left-[25%] h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#50d8af] opacity-[0.05] blur-[80px]" />

        <div className="container-custom relative z-10 grid h-full w-full items-center py-16 lg:grid-cols-2 lg:py-0">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm font-medium">
              <Link to="/" className="text-[#50d8af] transition-colors hover:brightness-110">
                Home
              </Link>
              <span className="text-[#D8E5F2]/50">{'>'}</span>
              {selectedConsultant ? (
                <>
                  <button
                    type="button"
                    onClick={handleBackToConsultants}
                    className="text-[#50d8af] transition-colors hover:brightness-110"
                  >
                    Consultation
                  </button>
                  <span className="text-[#D8E5F2]/50">{'>'}</span>
                  <span className="text-white">{selectedConsultant.managerName}</span>
                </>
              ) : (
                <span className="text-white">Consultation</span>
              )}
            </nav>

            {/* Badge */}
            <div className="mb-6 inline-block rounded-full border border-[#50d8af] px-4 py-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#50d8af]">
                CONSULTATION
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Book a Free <span className="text-[#50d8af]">Consultation</span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#D8E5F2]">
              Select an expert consultant, view their live 7-day schedule, and choose a convenient
              slot to discuss your project roadmap.
            </p>
          </motion.div>
        </div>

        {/* Right Side - Image and angled shapes */}
        <div className="pointer-events-none absolute top-0 right-0 z-0 hidden h-full w-[55%] overflow-visible lg:block">
          <div
            className="absolute inset-0 z-10 bg-[#50d8af]"
            style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }}
          />
          <div
            className="absolute inset-0 z-10 bg-[#0c2e8a]"
            style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }}
          />
          <div
            className="absolute inset-0 z-20 bg-[#0c2e8a]"
            style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
          >
            {heroBannerSrc ? (
              <img
                src={heroBannerSrc}
                alt="Book a Free Consultation"
                className="h-full w-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-[#0c2e8a]/20 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#0c2e8a]/50" />
          </div>
        </div>
      </section>

      {/* Main Interactive Booking Section */}
      <section
        id="book-form"
        className="relative bg-[linear-gradient(180deg,#f8faff_0%,#ffffff_50%,#f8faff_100%)] py-12 sm:py-16 dark:bg-none dark:bg-[#071124]"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          {/* SELECT CONSULTANT (Shown first before clicking a consultant) */}
          {!selectedConsultant && (
          <div className="mb-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-primary-900">
                  Choose Your Consultant
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Select a regional consultant to inspect their 7-day schedule and book your session.
                </p>
              </div>

              {/* Country filter tabs */}
              {countries.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCountryFilter('ALL')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                      countryFilter === 'ALL'
                        ? 'bg-primary-900 text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-400'
                    }`}
                  >
                    All Consultants ({consultants.length})
                  </button>
                  {countries.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCountryFilter(String(c.id))}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                        countryFilter === String(c.id)
                          ? 'bg-primary-900 text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-400'
                      }`}
                    >
                      {c.countryName || c.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Consultant Cards Grid */}
            {filteredConsultants.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredConsultants.map((c) => {
                  const isSelected = selectedConsultant?.id === c.id;
                  const profileUrl = resolveMediaUrl(c.profileImage);

                  return (
                    <div
                      key={c.id}
                      onClick={() => handleSelectConsultant(c)}
                      className={`group relative flex flex-col justify-between rounded-2xl border p-5 sm:p-6 transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? 'border-primary-600 bg-primary-50/40 shadow-md ring-2 ring-primary-500/30'
                          : 'border-slate-200/90 bg-white hover:border-primary-300 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        {profileUrl ? (
                          <img
                            src={profileUrl}
                            alt={c.managerName}
                            className="h-16 w-16 rounded-2xl object-cover ring-2 ring-primary-100 shadow-sm shrink-0"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-700 to-primary-900 text-xl font-extrabold text-white shadow-sm ring-2 ring-primary-100">
                            {c.managerName.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-extrabold text-primary-900 text-base sm:text-lg truncate group-hover:text-primary-700 transition-colors">
                              {c.managerName}
                            </h3>
                            {c.isPrimary && (
                              <span className="rounded-full bg-accent-100 px-2 py-0.5 text-[10px] font-bold text-accent-700 shrink-0">
                                Lead
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-slate-500 truncate mt-0.5">
                            {c.designation || 'Enterprise Technology Consultant'}
                          </p>
                          {c.country && (
                            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                              <FaGlobe className="text-[11px] text-primary-600" />
                              {c.country.countryName}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 border-t border-slate-100 pt-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                          <FaClock className="text-primary-600 text-[11px]" /> 30-min call
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${
                            isSelected
                              ? 'bg-primary-600 text-white shadow-xs'
                              : 'bg-primary-50 text-primary-700 group-hover:bg-primary-600 group-hover:text-white'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <FaCheck className="text-[10px]" /> Selected
                            </>
                          ) : (
                            <>
                              Select Consultant <FaArrowRight className="text-[10px]" />
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-slate-500">
                <FaUserTie className="mx-auto text-3xl text-slate-400 mb-2" />
                <p className="font-semibold text-slate-700">No consultants listed under this filter.</p>
                <p className="text-xs text-slate-400 mt-1">Please select "All Consultants" or choose your country in the booking form below.</p>
              </div>
            )}
          </div>
          )}

          {/* Back to All Consultants bar + 7-DAY AVAILABILITY SCHEDULE (Shown after clicking a consultant) */}
          {selectedConsultant && (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleBackToConsultants}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-primary-900 shadow-sm transition-all hover:-translate-x-0.5 hover:border-primary-400 hover:bg-primary-50/60 dark:border-slate-700 dark:bg-[#0e1a33] dark:text-slate-100 dark:hover:border-[#50d8af] dark:hover:bg-[#132240]"
                >
                  <FaArrowLeft className="text-xs text-primary-600 dark:text-[#50d8af]" />
                  Back to All Consultants
                </button>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                  Booking with <strong className="text-primary-900 dark:text-white">{selectedConsultant.managerName}</strong>
                </span>
              </div>

              <motion.div
                ref={scheduleSectionRef}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-14 scroll-mt-28 rounded-3xl border border-primary-200/80 bg-white p-6 sm:p-8 shadow-xl shadow-primary-900/5 dark:border-slate-700/80 dark:bg-[#0e1a33] dark:shadow-black/40"
              >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700/80">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-primary-100/70 px-3.5 py-1 text-xs font-bold text-primary-800 dark:border dark:border-[#50d8af]/35 dark:bg-[#0c2e8a] dark:text-[#50d8af]">
                    <FaCalendarDays className="text-primary-600 dark:text-[#50d8af]" /> 7-Day Live Schedule
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-primary-900 mt-2 dark:text-white">
                    Available Times for {selectedConsultant.managerName}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5 dark:text-slate-300">
                    Click a day and select your preferred available slot.
                  </p>
                </div>
                {selectedDate && selectedTime && (
                  <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-emerald-800 text-xs font-bold dark:border-[#50d8af]/40 dark:bg-emerald-950/70 dark:text-[#50d8af]">
                    <FaCircleCheck className="text-emerald-600 text-sm dark:text-[#50d8af]" />
                    <span>Selected: {selectedDate} at {selectedTime}</span>
                  </div>
                )}
              </div>

              {loadingAvailability ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 py-6">
                  {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <div key={i} className="h-28 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                  ))}
                </div>
              ) : (
                <>
                  {/* 7 Day Tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 sm:gap-3">
                    {availabilityDays.map((day) => {
                      const isDaySelected = selectedDate === day.date;
                      const hasSlots = day.availableCount > 0;

                      return (
                        <button
                          key={day.date}
                          type="button"
                          onClick={() => handleSelectDay(day.date)}
                          className={`flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl border text-center transition-all cursor-pointer ${
                            isDaySelected
                              ? 'border-[#0c2e8a] bg-[#0c2e8a] text-white shadow-md scale-[1.02] dark:border-[#50d8af] dark:bg-[#0c2e8a]'
                              : hasSlots
                              ? 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-primary-300 hover:bg-white dark:border-slate-700 dark:bg-[#132240] dark:text-slate-100 dark:hover:border-[#50d8af]/70 dark:hover:bg-[#1a2f57]'
                              : 'border-slate-100 bg-slate-50/30 text-slate-400 opacity-60 dark:border-slate-800 dark:bg-[#0b162c] dark:text-slate-500'
                          }`}
                        >
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${isDaySelected ? 'text-white/85' : 'text-slate-500 dark:text-slate-300'}`}>
                            {day.dayShort}
                          </span>
                          <span className={`text-xl sm:text-2xl font-black mt-0.5 leading-none ${isDaySelected ? 'text-white' : 'text-primary-900 dark:text-white'}`}>
                            {day.dayNumber}
                          </span>
                          <span className={`text-[10px] font-semibold mt-0.5 ${isDaySelected ? 'text-white/75' : 'text-slate-400 dark:text-slate-300'}`}>
                            {day.month}
                          </span>
                          <span
                            className={`mt-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                              isDaySelected
                                ? 'bg-[#50d8af] text-[#0c2e8a]'
                                : hasSlots
                                ? 'bg-emerald-100 text-emerald-800 dark:border dark:border-[#50d8af]/35 dark:bg-emerald-950/80 dark:text-[#50d8af]'
                                : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            {day.isWeekend ? 'Weekend' : hasSlots ? `${day.availableCount} slots` : 'No slots'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Time Slots Grid for the Active Day */}
                  {activeDayObj && (
                    <div className="mt-8 rounded-2xl border border-slate-100 bg-slate-50/80 p-5 sm:p-6 dark:border-slate-700/80 dark:bg-[#091326]">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-200 flex items-center gap-1.5">
                          <FaClock className="text-primary-600 dark:text-[#50d8af]" />
                          Time slots for {activeDayObj.dayName}, {activeDayObj.month} {activeDayObj.dayNumber} ({activeDayObj.date})
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">Duration: 30 minutes</span>
                      </div>

                      {activeDayObj.slots && activeDayObj.slots.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2.5">
                          {activeDayObj.slots.map((slot) => {
                            const isSlotSelected =
                              selectedDate === activeDayObj.date && selectedTime === slot.time;

                            return (
                              <button
                                key={slot.time}
                                type="button"
                                disabled={!slot.available}
                                onClick={() => handleSelectTimeSlot(slot)}
                                className={`flex flex-col items-center justify-center py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                                  isSlotSelected
                                    ? 'bg-[#0c2e8a] text-white shadow-md ring-2 ring-[#50d8af]'
                                    : slot.available
                                    ? 'bg-white border border-slate-200 text-primary-900 hover:border-primary-500 hover:bg-primary-50 active:scale-95 cursor-pointer dark:bg-[#132240] dark:border-slate-700 dark:text-white dark:hover:border-[#50d8af] dark:hover:bg-[#0c2e8a]'
                                    : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-50 dark:bg-[#0b162c] dark:border-slate-800 dark:text-slate-500'
                                }`}
                              >
                                <span>{slot.label}</span>
                                {!slot.available && (
                                  <span className="text-[9px] font-normal text-slate-400 dark:text-slate-500 mt-0.5">
                                    {slot.reason === 'booked' ? 'Booked' : slot.reason === 'past' ? 'Past' : 'Off'}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-center text-xs text-slate-500 dark:text-slate-400 py-4">
                          No slots available on this day. Please select another date above.
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </motion.div>
            </>
          )}

          {/* CONSULTANT BOOKING FORM (Appears only after an available slot is selected) */}
          {selectedConsultant && ((selectedDate && selectedTime) || success) && (
          <div ref={bookingFormRef} className="scroll-mt-24">
            <div className="mx-auto max-w-3xl">
              {/* Form container */}
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: 0.05 }}
                className="rounded-[28px] border border-slate-200/90 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(10,31,68,0.25)] sm:p-8 lg:p-10 dark:border-slate-700/80 dark:bg-[#0e1a33] dark:shadow-black/40"
              >
                {success ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-50 text-accent-600 dark:bg-emerald-950/80 dark:text-[#50d8af]">
                      <FaCheck className="text-2xl" />
                    </div>
                    <h3 className="mt-5 text-2xl font-extrabold text-primary-900 dark:text-white">You&apos;re booked in!</h3>
                    <p className="mx-auto mt-3 max-w-md text-muted dark:text-slate-300">
                      Thanks{submittedFirstName ? `, ${submittedFirstName}` : ''}. We&apos;ve reserved your consultation with{' '}
                      <span className="font-semibold text-primary-900 dark:text-white">{selectedConsultant?.managerName || 'our team'}</span>.
                      Confirmation and meeting link have been dispatched to your email.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSuccess(false);
                          setSubmittedFirstName('');
                        }}
                        className="btn-primary"
                      >
                        Book another slot
                      </button>
                      <Link to="/" className="btn-outline">
                        Back to home
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    {/* Selected Consultant & Chosen Slot Summary Pill */}
                    {selectedConsultant ? (
                      <div className="mb-6 rounded-2xl border border-primary-200 bg-primary-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dark:border-[#50d8af]/35 dark:bg-[#132240]">
                        <div className="flex items-center gap-3">
                          {selectedConsultant.profileImage ? (
                            <img
                              src={resolveMediaUrl(selectedConsultant.profileImage)}
                              alt={selectedConsultant.managerName}
                              className="h-12 w-12 rounded-xl object-cover ring-1 ring-primary-200 dark:ring-[#50d8af]/40 shrink-0"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-xl bg-primary-800 dark:bg-[#0c2e8a] text-white font-bold flex items-center justify-center shrink-0">
                              {selectedConsultant.managerName.charAt(0)}
                            </div>
                          )}
                          <div>
                            <div className="text-xs font-bold text-accent-700 dark:text-[#50d8af] uppercase tracking-wider">
                              Assigned Consultant
                            </div>
                            <div className="text-sm font-extrabold text-primary-900 dark:text-white">
                              {selectedConsultant.managerName} · {selectedConsultant.designation || 'Consultant'}
                              {selectedConsultant.country?.countryName ? ` (${selectedConsultant.country.countryName})` : ''}
                            </div>
                            <div className="text-xs text-primary-700 dark:text-slate-200 font-semibold mt-0.5 flex flex-wrap items-center gap-2">
                              <span>📅 {selectedDate}</span>
                              <span>⏰ {selectedTime} (30 min)</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            scheduleSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="text-xs font-bold text-primary-700 hover:text-primary-900 dark:text-[#50d8af] dark:hover:text-white underline underline-offset-2 shrink-0 self-end sm:self-center"
                        >
                          Change slot
                        </button>
                      </div>
                    ) : null}

                    <div className="mb-7 flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-700/80 pb-5">
                      <div>
                        <h2 className="text-xl font-extrabold text-primary-900 dark:text-white sm:text-2xl">
                          Your Consultation Details
                        </h2>
                        <p className="mt-1 text-sm text-muted dark:text-slate-300">
                          Fill in your details below to confirm the appointment.
                        </p>
                      </div>
                      <div className="hidden shrink-0 items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 sm:inline-flex dark:border dark:border-slate-700 dark:bg-[#132240] dark:text-slate-200">
                        <FaClock className="dark:text-[#50d8af]" /> 30-min call
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="label" htmlFor="name">
                          Full name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="name"
                          className={`input-field${fieldErrors.name ? ' border-rose-500' : ''}`}
                          placeholder="Your name"
                          {...register('name', { required: true })}
                        />
                        {fieldErrors.name && (
                          <p className="mt-1 text-xs text-rose-500">{fieldErrors.name}</p>
                        )}
                      </div>
                      <div>
                        <label className="label" htmlFor="email">
                          Work email <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="email"
                          type="email"
                          className={`input-field${fieldErrors.email ? ' border-rose-500' : ''}`}
                          placeholder="you@company.com"
                          {...register('email', { required: true })}
                        />
                        {fieldErrors.email ? (
                          <p className="mt-1 text-xs text-rose-500">{fieldErrors.email}</p>
                        ) : (
                          <p className="mt-1 text-xs text-muted">{EMAIL_HELP}</p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="label" htmlFor="phone-local">
                          Phone <span className="text-rose-500">*</span>
                        </label>
                        <div className="grid gap-2 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                          <select
                            id="phone-country"
                            className="input-field"
                            value={phoneCountryCode}
                            onChange={(e) => handlePhoneCountryChange(e.target.value)}
                          >
                            {COUNTRY_PHONE_OPTIONS.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.dialCode ? `${c.name} (${c.dialCode})` : c.name}
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-2">
                            {selectedPhoneCountry.dialCode ? (
                              <span className="input-field flex w-24 shrink-0 items-center justify-center bg-slate-50 text-sm font-semibold text-primary-800 dark:bg-[#132240] dark:border-slate-700 dark:text-[#50d8af]">
                                {selectedPhoneCountry.dialCode}
                              </span>
                            ) : null}
                            <input
                              id="phone-local"
                              type="tel"
                              required
                              className={`input-field flex-1${fieldErrors.phone ? ' border-rose-500' : ''}`}
                              value={phoneLocal}
                              onChange={(e) => {
                                const allowPlus = !selectedPhoneCountry.dialCode;
                                setPhoneLocal(
                                  sanitizePhoneDigits(e.target.value, {
                                    allowLeadingPlus: allowPlus,
                                  })
                                );
                                if (fieldErrors.phone) {
                                  setFieldErrors((prev) => {
                                    const next = { ...prev };
                                    delete next.phone;
                                    return next;
                                  });
                                }
                              }}
                              placeholder={phonePlaceholder}
                              inputMode="tel"
                            />
                          </div>
                        </div>
                        {fieldErrors.phone ? (
                          <p className="mt-1 text-xs text-rose-500">{fieldErrors.phone}</p>
                        ) : (
                          <p className="mt-1 text-xs text-muted">
                            {selectedPhoneCountry.dialCode
                              ? `Example: ${selectedPhoneCountry.dialCode}771234567`
                              : 'Enter your full number with country code, e.g. +14155552671'}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="label" htmlFor="business">
                          Company
                        </label>
                        <input
                          id="business"
                          className="input-field"
                          placeholder="Company name"
                          {...register('business')}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="label" htmlFor="message">
                          Project notes
                        </label>
                        <textarea
                          id="message"
                          rows={3}
                          className="input-field resize-none"
                          placeholder="Briefly describe your project goals, technology stack, or timeline…"
                          {...register('message')}
                        />
                      </div>
                    </div>

                    <HumanVerification
                      ref={turnstileRef}
                      onVerify={(token) => setTurnstileToken(token)}
                      onExpire={() => setTurnstileToken('')}
                      onError={() => setTurnstileToken('')}
                      className="my-3"
                    />

                    <div className="mt-7">
                      <button
                        type="submit"
                        disabled={loading || !turnstileToken}
                        className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {loading ? 'Submitting…' : selectedConsultant ? `Book Consultation with ${selectedConsultant.managerName}` : 'Confirm Consultation Booking'}
                      </button>
                      <p className="mt-3 text-center text-xs text-muted">
                        No credit card required. Free 30-minute consultation via Google Meet.
                      </p>
                    </div>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
          )}
        </div>
      </section>
    </>
  );
}
