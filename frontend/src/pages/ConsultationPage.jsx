import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FaArrowRight,
  FaCalendarCheck,
  FaCheck,
  FaClock,
  FaEnvelope,
  FaLocationDot,
  FaPhone,
  FaShieldHalved,
  FaVideo,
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

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const STEPS = [
  {
    icon: FaCalendarCheck,
    title: 'Share your preferred slot',
    text: 'Pick a date and time that works for you. We confirm within one business day.',
  },
  {
    icon: FaVideo,
    title: 'Meet on Google Meet',
    text: 'Join a focused 30-minute call with a consultant matched to your region.',
  },
  {
    icon: FaShieldHalved,
    title: 'Leave with a clear plan',
    text: 'Walk away with scope direction, timeline options, and next steps—no obligation.',
  },
];

export default function ConsultationPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submittedFirstName, setSubmittedFirstName] = useState('');
  const [countries, setCountries] = useState([]);
  const [phoneCountryCode, setPhoneCountryCode] = useState('LK');
  const [phoneLocal, setPhoneLocal] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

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

  const selectedPhoneCountry = findCountryByCode(phoneCountryCode);
  const phonePlaceholder = selectedPhoneCountry.dialCode ? '771234567' : '+14155552671';

  const { register, handleSubmit, reset } = useForm({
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

  useEffect(() => {
    publicApi
      .getCountries({ limit: 100 })
      .then((res) => setCountries(res.data || []))
      .catch(() => setCountries([]));
  }, []);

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

    if (!data.countryId) errors.countryId = 'Please select a consultant country.';
    if (!data.preferredDate) errors.preferredDate = 'Please choose a preferred date.';
    if (!data.preferredTime) errors.preferredTime = 'Please choose a preferred time.';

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

    setLoading(true);
    try {
      await publicApi.submitConsultation({
        fullName: data.name.trim(),
        email: data.email.trim(),
        phone: internationalPhone,
        companyName: data.business?.trim() || '',
        countryId: Number(data.countryId),
        preferredDate: data.preferredDate,
        preferredTime: data.preferredTime,
        preferredLanguage: data.preferredLanguage || 'en',
        projectDescription: data.message?.trim() || '',
        meetingPlatform: 'google_meet',
        customerTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      });
      setSubmittedFirstName(data.name.trim().split(/\s+/)[0] || '');
      setSuccess(true);
      toast.success('Consultation request submitted!');
      reset();
      setPhoneCountryCode('LK');
      setPhoneLocal('');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <>
      <Helmet>
        <title>Book a Consultation | {companyName}</title>
        <meta
          name="description"
          content={`Book a free consultation with ${companyName}. Share your goals and get a clear technology roadmap.`}
        />
      </Helmet>

      {/* Hero — one composition */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061533] via-[#0a1f44] to-[#123a7a] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 22%, rgba(35,213,171,0.28), transparent 42%), radial-gradient(circle at 88% 12%, rgba(92,132,255,0.35), transparent 38%), linear-gradient(180deg, transparent 55%, rgba(6,21,51,0.55))',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        <div className="relative mx-auto max-w-[1400px] px-4 pb-16 pt-[120px] sm:px-6 lg:px-8 lg:pb-20">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="mx-auto max-w-3xl text-center"
          >
            <motion.p
              variants={fadeUp}
              className="text-sm font-bold uppercase tracking-[0.28em] text-accent-300"
            >
              {companyName}
            </motion.p>
            <motion.h1
              variants={fadeUp}
              className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]"
            >
              Book a free consultation
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg"
            >
              Tell us what you want to build. We&apos;ll map the right approach, timeline, and team
              for your project.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap justify-center gap-3">
              <a href="#book-form" className="btn-accent">
                Schedule now <FaArrowRight className="text-xs" />
              </a>
              <Link
                to="/quotation"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/5 px-6 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white hover:text-primary-900"
              >
                Prefer a quote?
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Booking composition */}
      <section
        id="book-form"
        className="relative scroll-mt-28 bg-[linear-gradient(180deg,#f5f8ff_0%,#ffffff_42%,#f7f9fc_100%)] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-14">
            {/* Left narrative */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="lg:sticky lg:top-28"
            >
              <h2 className="text-2xl font-extrabold tracking-tight text-primary-900 sm:text-3xl">
                What happens after you book
              </h2>
              <p className="mt-3 text-muted">
                A short, structured conversation—designed to save you weeks of guessing.
              </p>

              <ol className="mt-8 space-y-6">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
                      <step.icon className="text-lg" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
                          Step {index + 1}
                        </span>
                      </div>
                      <h3 className="mt-1 font-bold text-primary-900">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-10 space-y-4 border-t border-slate-200/80 pt-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-700">
                  Reach us directly
                </p>
                {normalizedPhone ? (
                  <a
                    href={`tel:${normalizedPhone}`}
                    className="flex items-center gap-3 text-sm text-primary-900 transition hover:text-primary-600"
                  >
                    <FaPhone className="text-primary-600" />
                    {phone}
                  </a>
                ) : null}
                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="flex items-center gap-3 text-sm text-primary-900 transition hover:text-primary-600"
                  >
                    <FaEnvelope className="text-primary-600" />
                    {contactEmail}
                  </a>
                ) : null}
                {formattedAddress ? (
                  <div className="flex items-start gap-3 text-sm text-muted">
                    <FaLocationDot className="mt-0.5 shrink-0 text-primary-600" />
                    <span>{formattedAddress}</span>
                  </div>
                ) : null}
              </div>
            </motion.div>

            {/* Form — interaction container */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.05 }}
              className="rounded-[28px] border border-slate-200/90 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(10,31,68,0.35)] sm:p-8 lg:p-10"
            >
              {success ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-50 text-accent-600">
                    <FaCheck className="text-2xl" />
                  </div>
                  <h3 className="mt-5 text-2xl font-extrabold text-primary-900">You&apos;re booked in</h3>
                  <p className="mx-auto mt-3 max-w-md text-muted">
                    Thanks{submittedFirstName ? `, ${submittedFirstName}` : ''}. Our team will
                    confirm your consultation shortly by email.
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
                  <div className="mb-7 flex items-start justify-between gap-4 border-b border-slate-100 pb-6">
                    <div>
                      <h2 className="text-xl font-extrabold text-primary-900 sm:text-2xl">
                        Consultation details
                      </h2>
                      <p className="mt-1 text-sm text-muted">
                        Required fields are marked. Takes about two minutes.
                      </p>
                    </div>
                    <div className="hidden shrink-0 items-center gap-2 rounded-full bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 sm:inline-flex">
                      <FaClock /> ~30 min call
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
                        <p className="mt-1 text-xs text-gray-400">{EMAIL_HELP}</p>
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
                            <span className="input-field flex w-24 shrink-0 items-center justify-center bg-slate-50 text-sm font-semibold text-primary-800">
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

                    <div>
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
                    <div>
                      <label className="label" htmlFor="countryId">
                        Consultant country <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="countryId"
                        className={`input-field${fieldErrors.countryId ? ' border-rose-500' : ''}`}
                        {...register('countryId', { required: true })}
                      >
                        <option value="">Select consultant country</option>
                        {countries.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.countryName || c.name}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.countryId ? (
                        <p className="mt-1 text-xs text-rose-500">{fieldErrors.countryId}</p>
                      ) : !countries.length ? (
                        <p className="mt-1 text-xs text-muted">
                          No consultant countries available yet.
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label className="label" htmlFor="preferredDate">
                        Preferred date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="preferredDate"
                        type="date"
                        min={minDate}
                        className={`input-field${fieldErrors.preferredDate ? ' border-rose-500' : ''}`}
                        {...register('preferredDate', { required: true })}
                      />
                      {fieldErrors.preferredDate && (
                        <p className="mt-1 text-xs text-rose-500">{fieldErrors.preferredDate}</p>
                      )}
                    </div>
                    <div>
                      <label className="label" htmlFor="preferredTime">
                        Preferred time <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="preferredTime"
                        type="time"
                        className={`input-field${fieldErrors.preferredTime ? ' border-rose-500' : ''}`}
                        {...register('preferredTime', { required: true })}
                      />
                      {fieldErrors.preferredTime && (
                        <p className="mt-1 text-xs text-rose-500">{fieldErrors.preferredTime}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="label" htmlFor="message">
                        Project notes
                      </label>
                      <textarea
                        id="message"
                        rows={4}
                        className="input-field resize-none"
                        placeholder="Briefly describe your goals, timeline, or challenges…"
                        {...register('message')}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary mt-7 w-full !py-4"
                  >
                    {loading ? 'Submitting…' : 'Confirm consultation request'}
                  </button>
                  <p className="mt-4 text-center text-xs text-muted">
                    By submitting, you agree we may contact you about this booking.
                    {' '}
                    <Link to="/contact" className="font-semibold text-primary-700 hover:underline">
                      Prefer email instead?
                    </Link>
                  </p>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
