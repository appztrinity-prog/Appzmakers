import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  FaArrowRight, FaChevronDown, FaXmark, FaLocationDot,
  FaBriefcase, FaGraduationCap, FaMoneyBillWave, FaBuilding,
  FaEnvelope, FaPhone, FaWhatsapp, FaClock, FaCalendarDays,
  FaLinkedin, FaFacebook, FaTwitter, FaInstagram, FaYoutube, FaDownload,
  FaCheck, FaPaperPlane, FaUser, FaRocket
} from 'react-icons/fa6';
import { publicApi, homeApi } from '../api/services';
import { formatSettingsAddress, normalizePublicSettings } from '../api/mappers';
import { getApiErrorMessage, isValidEmail, EMAIL_HELP } from '../utils/apiError';
import {
  COUNTRY_PHONE_OPTIONS,
  CURRENCY_OPTIONS,
  findCountryByCode,
} from '../utils/countryOptions';
import {
  buildInternationalPhone,
  sanitizePhoneDigits,
  validateInternationalPhone,
} from '../utils/internationalPhone';
import { PageLoader } from '../components/ui/Skeleton';
import CountrySelect from '../components/ui/CountrySelect';
import { resolveMediaUrl } from '../utils/mediaUrl';
import { fadeUp, fadeLeft, fadeRight, stagger, viewport } from '../components/home/motion';
import heroImage from '../assets/hero.png';
import contactHeroImg from '../assets/contact-hero.jpg';
import {
  careersHeroStats, whyJoinReasons, lifeGallery, values, benefits, hiringProcess,
  internships,
} from '../data/careersPageData';

export function CareersPage({ hideHero = false }) {
  const { data, isLoading } = useQuery({ queryKey: ['jobs'], queryFn: () => publicApi.getJobs({ limit: 100 }) });
  const { data: faqsData } = useQuery({
    queryKey: ['faqs', 'careers'],
    queryFn: () => publicApi.getFaqs({ section: 'careers', limit: 20 }),
  });
  const { data: employeeTestimonialsData } = useQuery({
    queryKey: ['employee-testimonials', 'public'],
    queryFn: () => publicApi.getTestimonials({ testimonialType: 'employee', limit: 20 }),
  });
  const faqItems = faqsData?.data || [];
  const employeeTestimonials = employeeTestimonialsData?.data || [];
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [avatarErrors, setAvatarErrors] = useState({});
  const [openFaq, setOpenFaq] = useState(0);
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('All');
  const [experience, setExperience] = useState('All');
  const [location, setLocation] = useState('All');
  const [employment, setEmployment] = useState('All');
  const [page, setPage] = useState(1);
  const [applyJob, setApplyJob] = useState(null);
  const {
    register, handleSubmit, reset, formState: { isSubmitting },
  } = useForm();

  const apiJobs = data?.data;
  const jobs = useMemo(() => (Array.isArray(apiJobs) ? apiJobs : []).map((job) => ({
    ...job,
    department: job.department || 'Engineering',
    location: job.location || 'Remote',
    employment_type: job.employment_type || 'Full Time',
    experience: job.experience || 'Not specified',
    salary: job.salary || 'Not specified',
    short_description: job.short_description || job.description || 'Build impactful products with a high-performing team.',
    skills: Array.isArray(job.skills) && job.skills.length
      ? job.skills
      : ['Communication', 'Problem Solving', 'Teamwork'],
    slug: job.slug || String(job.id),
  })), [apiJobs]);

  const departments = useMemo(() => ['All', ...new Set(jobs.map((j) => j.department))], [jobs]);
  const experiences = useMemo(() => ['All', ...new Set(jobs.map((j) => j.experience))], [jobs]);
  const locations = useMemo(() => ['All', ...new Set(jobs.map((j) => j.location))], [jobs]);
  const employments = useMemo(() => ['All', ...new Set(jobs.map((j) => j.employment_type))], [jobs]);

  const filteredJobs = useMemo(() => jobs.filter((job) => {
    const q = query.toLowerCase();
    const byQuery = !q || job.title?.toLowerCase().includes(q) || job.short_description?.toLowerCase().includes(q);
    const byDepartment = department === 'All' || job.department === department;
    const byExperience = experience === 'All' || job.experience === experience;
    const byLocation = location === 'All' || job.location === location;
    const byEmployment = employment === 'All' || job.employment_type === employment;
    return byQuery && byDepartment && byExperience && byLocation && byEmployment;
  }), [jobs, query, department, experience, location, employment]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const paginatedJobs = useMemo(
    () => filteredJobs.slice((page - 1) * pageSize, page * pageSize),
    [filteredJobs, page, pageSize],
  );

  if (isLoading) return <PageLoader />;

  const submitApplication = async (values) => {
    try {
      if (!applyJob?.id || applyJob.id === 'general') {
        toast.error('Please choose an open position to apply.');
        return;
      }
      if (!values.resume?.[0]) {
        toast.error('Please upload your resume (PDF/DOC).');
        return;
      }
      const fd = new FormData();
      fd.append('name', values.name);
      fd.append('email', values.email);
      fd.append('phone', values.phone || '');
      fd.append('linkedin', values.linkedin || '');
      fd.append('portfolio', values.portfolio || '');
      fd.append('cover_letter', values.cover_letter || '');
      fd.append('job_id', applyJob.id);
      fd.append('resume', values.resume[0]);
      await publicApi.submitJobApplication(fd);
      toast.success('Application submitted successfully!');
      reset();
      setApplyJob(null);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Failed to submit application. Please try again.')
      );
    }
  };

  return (
    <>
      {!hideHero && (
        <section className="relative overflow-hidden bg-gradient-to-br from-section via-white to-canvas pt-28 pb-16 sm:pt-32 sm:pb-20">
          <div className="pointer-events-none absolute -left-16 top-10 h-72 w-72 rounded-full bg-primary-200/40 blur-3xl" />
          <div className="pointer-events-none absolute right-0 top-20 h-80 w-80 rounded-full bg-accent-200/30 blur-3xl" />
          <div className="container-custom grid items-center gap-12 lg:grid-cols-2">
            <motion.div variants={stagger} initial="hidden" animate="show">
              <motion.span variants={fadeUp} className="eyebrow">
                Careers
              </motion.span>
              <motion.h1 variants={fadeUp} className="mt-6 text-4xl font-extrabold leading-tight text-primary-900 sm:text-5xl">
                Build Your <span className="text-accent-400">Future</span>
                <br />
                With AppZ Makers
              </motion.h1>
              <motion.p variants={fadeUp} className="mt-5 max-w-xl text-lg text-muted">
                Join a global software team building innovative digital products across web, mobile, AI,
                cloud, and enterprise platforms.
              </motion.p>
              <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-4">
                <a href="#open-positions" className="btn-accent">View Open Positions</a>
                <a
                  href="#open-positions"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary-600 bg-white px-6 py-3.5 font-semibold text-primary-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-600 hover:text-white hover:shadow-lg"
                >
                  Apply Now
                </a>
              </motion.div>
            </motion.div>

            <motion.div variants={fadeRight} initial="hidden" animate="show" className="relative">
              <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-primary-200/40 to-accent-200/30 blur-2xl" />
              <div className="overflow-hidden rounded-[28px] border border-[#E8EEF8] shadow-2xl shadow-primary-900/10">
                <img src={heroImage} alt="AppZ Makers team" className="aspect-[16/10] w-full object-cover" />
              </div>
              {careersHeroStats.map((s, i) => (
                <div key={s.label} className={`glass absolute rounded-2xl border border-[#E8EEF8] px-4 py-3 shadow-xl ${i === 0 ? '-left-3 top-6' : i === 1 ? '-right-3 top-1/2 -translate-y-1/2' : '-left-2 bottom-6'}`}>
                  <div className="text-xl font-extrabold text-primary-900">{s.value}</div>
                  <div className="text-xs font-semibold text-muted">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

      <section className="section-padding bg-white">
        <div className="container-custom grid gap-10 lg:grid-cols-2">
          <motion.div variants={fadeLeft} initial="hidden" whileInView="show" viewport={viewport}>
            <h2 className="section-title">Why Join AppZ Makers</h2>
            <p className="mt-4 text-lg text-muted">Grow your career with a people-first engineering culture and real product ownership.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {whyJoinReasons.map((reason) => (
                <div key={reason} className="rounded-2xl border border-[#E8EEF8] bg-canvas p-4 font-semibold text-primary-900">
                  {reason}
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div variants={fadeRight} initial="hidden" whileInView="show" viewport={viewport} className="grid grid-cols-2 gap-4">
            {lifeGallery.map((item) => (
              <div key={item.title} className="overflow-hidden rounded-2xl border border-[#E8EEF8]">
                <img src={item.image} alt={item.title} className="h-40 w-full object-cover" />
                <div className="p-3 text-sm font-bold text-primary-900">{item.title}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="section-padding bg-section">
        <div className="container-custom">
          <h2 className="section-title text-center">Our Values</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v) => (
              <motion.div key={v} whileHover={{ y: -4 }} className="rounded-2xl border border-[#E8EEF8] bg-white p-5 text-center font-bold text-primary-900 shadow-sm">{v}</motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container-custom">
          <h2 className="section-title text-center">Employee Benefits</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => (
              <div key={benefit} className="rounded-2xl border border-[#E8EEF8] bg-canvas p-4 text-sm font-bold text-primary-900">{benefit}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-section">
        <div className="container-custom max-w-3xl">
          <h2 className="section-title text-center">Hiring Process</h2>
          <div className="mt-10 space-y-3">
            {hiringProcess.map((step, i) => (
              <div key={step} className="rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-sm font-extrabold text-white">{String(i + 1).padStart(2, '0')}</span>
                  <span className="font-bold text-primary-900">{step}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding bg-white" id="open-positions">
        <div className="container-custom">
          <h2 className="section-title text-center">Open Positions</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <input className="input-field lg:col-span-2" placeholder="Search jobs..." value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
            <select className="input-field" value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }}>{departments.map((d) => <option key={d}>{d}</option>)}</select>
            <select className="input-field" value={experience} onChange={(e) => { setExperience(e.target.value); setPage(1); }}>{experiences.map((x) => <option key={x}>{x}</option>)}</select>
            <select className="input-field" value={location} onChange={(e) => { setLocation(e.target.value); setPage(1); }}>{locations.map((l) => <option key={l}>{l}</option>)}</select>
            <select className="input-field lg:col-span-2" value={employment} onChange={(e) => { setEmployment(e.target.value); setPage(1); }}>{employments.map((et) => <option key={et}>{et}</option>)}</select>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {paginatedJobs.length === 0 ? (
              <div className="md:col-span-2 rounded-2xl border border-[#E8EEF8] bg-white p-10 text-center text-muted">
                No open positions right now. Check back soon, or contact HR.
              </div>
            ) : (
              paginatedJobs.map((job) => (
                <div key={job.id} className="rounded-2xl border border-[#E8EEF8] bg-white p-6 shadow-md shadow-primary-900/5">
                  <h3 className="text-xl font-extrabold text-primary-900">{job.title}</h3>
                  <div className="mt-3 grid gap-2 text-xs font-semibold text-slate-600 sm:grid-cols-2">
                    <span className="inline-flex items-center gap-2"><FaBuilding /> {job.department}</span>
                    <span className="inline-flex items-center gap-2"><FaLocationDot /> {job.location}</span>
                    <span className="inline-flex items-center gap-2"><FaBriefcase /> {job.employment_type}</span>
                    <span className="inline-flex items-center gap-2"><FaGraduationCap /> {job.experience}</span>
                    <span className="inline-flex items-center gap-2 sm:col-span-2"><FaMoneyBillWave /> {job.salary}</span>
                  </div>
                  <p className="mt-3 text-sm text-muted">{job.short_description}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {job.skills.map((s) => <span key={s} className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700">{s}</span>)}
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link to={`/careers/${job.slug}`} className="btn-outline !py-2.5 text-sm">
                      View details
                    </Link>
                    <button type="button" onClick={() => setApplyJob(job)} className="btn-primary !py-2.5 text-sm">
                      Apply Now <FaArrowRight className="text-xs" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} className="btn-outline !py-2 text-sm">Previous</button>
            <span className="text-sm font-bold text-primary-900">Page {page} / {totalPages}</span>
            <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="btn-outline !py-2 text-sm">Next</button>
          </div>
        </div>
      </section>

      <section className="section-padding bg-section">
        <div className="container-custom grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E8EEF8] bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-extrabold text-primary-900">Internship Program</h3>
            <p className="mt-3 text-muted">Kickstart your career with real-world mentoring and project exposure.</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {internships.map((item) => <span key={item} className="rounded-xl bg-canvas px-3 py-2 text-sm font-semibold text-primary-900">{item}</span>)}
            </div>
            <button type="button" onClick={() => document.getElementById('open-positions')?.scrollIntoView({ behavior: 'smooth' })} className="btn-primary mt-6">
              View Internship Roles <FaArrowRight className="text-xs" />
            </button>
          </div>

          <div className="rounded-2xl border border-[#E8EEF8] bg-white p-6 shadow-sm">
            <h3 className="text-2xl font-extrabold text-primary-900">Employee Testimonials</h3>
            {employeeTestimonials.length > 0 ? (
            <div className="mt-5">
              <div className="flex items-center gap-4">
                {(() => {
                  const t = employeeTestimonials[activeTestimonial];
                  const imgSrc = resolveMediaUrl(t.photo || t.image);
                  const initials = (t.name || '?').split(/\s+/).map((w) => w.charAt(0)).join('').toUpperCase().slice(0, 2);
                  const showImg = imgSrc && !avatarErrors[activeTestimonial];
                  return showImg ? (
                    <img
                      src={imgSrc}
                      alt={t.name}
                      className="h-16 w-16 shrink-0 rounded-full object-cover"
                      onError={() => setAvatarErrors((prev) => ({ ...prev, [activeTestimonial]: true }))}
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-lg font-bold text-white">
                      {initials}
                    </div>
                  );
                })()}
                <div>
                  <div className="font-bold text-primary-900">{employeeTestimonials[activeTestimonial].name}</div>
                  <div className="text-sm text-muted">
                    {employeeTestimonials[activeTestimonial].role || employeeTestimonials[activeTestimonial].position}
                    {employeeTestimonials[activeTestimonial].experience
                      ? ` • ${employeeTestimonials[activeTestimonial].experience} Years`
                      : ''}
                  </div>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {employeeTestimonials[activeTestimonial].text || employeeTestimonials[activeTestimonial].review}
              </p>
              <div className="mt-4 flex gap-2">
                {employeeTestimonials.map((_, i) => (
                  <button key={i} type="button" onClick={() => setActiveTestimonial(i)} className={`h-2.5 w-8 rounded-full ${i === activeTestimonial ? 'bg-primary-600' : 'bg-slate-200'}`} />
                ))}
              </div>
            </div>
            ) : (
              <p className="mt-4 text-sm text-muted">Employee stories will appear here once published in the admin dashboard.</p>
            )}
          </div>
        </div>
      </section>

      {faqItems.length > 0 && (
      <section className="section-padding bg-white" id="careers-faq">
        <div className="container-custom max-w-4xl">
          <h2 className="section-title text-center">Frequently Asked Questions</h2>
          <div className="mt-10 space-y-3">
            {faqItems.map((faq, i) => {
              const isOpen = i === openFaq;
              return (
                <div key={faq.id || faq.question} className="overflow-hidden rounded-2xl border border-[#E8EEF8] bg-canvas">
                  <button type="button" onClick={() => setOpenFaq(isOpen ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
                    <span className="font-bold text-primary-900">{faq.question}</span>
                    <FaChevronDown className={`text-xs text-primary-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                        <p className="border-t border-slate-100 px-6 pb-5 pt-2 text-sm text-muted">{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      <section className="section-padding bg-white">
        <div className="container-custom">
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-primary-800 via-primary-700 to-primary-900 px-6 py-14 text-center shadow-2xl shadow-primary-900/25 sm:px-12">
            <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
            <h2 className="relative text-3xl font-extrabold text-white sm:text-4xl">Ready To Join AppZ Makers?</h2>
            <div className="relative mt-8 flex flex-wrap justify-center gap-4">
              <button type="button" onClick={() => document.getElementById('open-positions')?.scrollIntoView({ behavior: 'smooth' })} className="btn-accent">Apply Now</button>
              <Link to="/contact" className="btn-ghost-light">Contact HR</Link>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {applyJob && (
          <>
            <motion.div className="fixed inset-0 z-[70] bg-primary-900/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setApplyJob(null)} />
            <motion.div className="fixed inset-0 z-[80] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="w-full max-w-2xl rounded-2xl border border-[#E8EEF8] bg-white p-6 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-xl font-extrabold text-primary-900">Apply - {applyJob.title}</h3>
                  <button type="button" className="rounded-lg p-2 hover:bg-slate-100" onClick={() => setApplyJob(null)}><FaXmark /></button>
                </div>
                <form onSubmit={handleSubmit(submitApplication)} className="grid gap-4 sm:grid-cols-2">
                  <input className="input-field" placeholder="Full Name" {...register('name', { required: true })} />
                  <input type="email" className="input-field" placeholder="Email" {...register('email', { required: true })} />
                  <input className="input-field" placeholder="Phone" {...register('phone')} />
                  <input className="input-field" placeholder="LinkedIn" {...register('linkedin')} />
                  <input className="input-field sm:col-span-2" placeholder="Portfolio" {...register('portfolio')} />
                  <input type="file" className="input-field sm:col-span-2" accept=".pdf,.doc,.docx" {...register('resume', { required: true })} />
                  <p className="sm:col-span-2 -mt-2 text-xs text-muted">Resume required (PDF, DOC, or DOCX).</p>
                  <textarea rows={4} className="input-field resize-none sm:col-span-2" placeholder="Cover Letter" {...register('cover_letter')} />
                  <button type="submit" disabled={isSubmitting} className="btn-primary sm:col-span-2">{isSubmitting ? 'Submitting...' : 'Submit Application'}</button>
                </form>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function CareerDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({ queryKey: ['job', slug], queryFn: () => publicApi.getJob(slug) });
  const [form, setForm] = useState({ name: '', email: '', phone: '', cover_letter: '' });
  const [resume, setResume] = useState(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) return <PageLoader />;
  const job = data?.data;
  if (!job) return <div className="text-center py-20">Not found</div>;

  const renderSection = (key, title) => {
    const value = job[key];
    if (!value || (Array.isArray(value) && !value.length)) return null;
    return (
      <div key={key} className="mb-8">
        <h3 className="text-xl font-bold capitalize mb-3">{title}</h3>
        {Array.isArray(value) ? (
          <ul className="list-disc space-y-2 pl-5 text-gray-600">
            {value.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-600 whitespace-pre-line">{value}</p>
        )}
      </div>
    );
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!resume) {
      toast.error('Please upload your resume (PDF/DOC).');
      return;
    }
    try {
      setSubmitting(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append('job_id', job.id);
      fd.append('resume', resume);
      await publicApi.submitJobApplication(fd);
      setSuccess(true);
      toast.success('Application submitted successfully!');
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Failed to submit application. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section-padding">
      <div className="container-custom grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
          <Link to="/careers" className="text-sm font-semibold text-primary-700 hover:underline">
            ← Back to careers
          </Link>
          <h1 className="mt-4 text-3xl font-bold mb-4">{job.title}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-8">
            <span>{job.location}</span>
            <span>{job.experience}</span>
            <span>{job.employment_type}</span>
            <span>{job.salary}</span>
          </div>
          {renderSection('description', 'Description')}
          {renderSection('requirements', 'Requirements')}
          {renderSection('responsibilities', 'Responsibilities')}
        </div>
        <form onSubmit={handleApply} className="card p-6 h-fit">
          <h3 className="font-bold mb-4">Apply for this position</h3>
          {success ? <p className="text-accent-600 font-semibold">Application submitted!</p> : (
            <div className="space-y-3">
              {['name', 'email', 'phone'].map((f) => (
                <input key={f} type={f === 'email' ? 'email' : 'text'} required={f !== 'phone'} placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                  className="input-field" value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
              ))}
              <textarea placeholder="Cover Letter" className="input-field" rows={4} value={form.cover_letter} onChange={(e) => setForm({ ...form, cover_letter: e.target.value })} />
              <input type="file" accept=".pdf,.doc,.docx" required className="input-field" onChange={(e) => setResume(e.target.files[0])} />
              <p className="text-xs text-muted">Resume required (PDF, DOC, or DOCX).</p>
              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

export function ContactPage({ hideHero = false }) {
  const [form, setForm] = useState({ name: '', email: '', company: '', phone: '', subject: '', message: '' });
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { data: contactData } = useQuery({ queryKey: ['contact-settings'], queryFn: homeApi.getContactSettings });
  const { data: branchesData } = useQuery({ queryKey: ['branches'], queryFn: publicApi.getBranches });
  const settings = normalizePublicSettings(contactData);
  const branches = branchesData?.data || [];
  
  const [openFaq, setOpenFaq] = useState(0);
  const faqs = [
    { question: 'How quickly will you respond to my inquiry?', answer: 'We typically respond within 24 hours.' },
    { question: 'Do you offer free consultation?', answer: 'Yes, we offer a free initial consultation.' },
    { question: 'What types of projects do you work on?', answer: 'We work on a wide variety of web and mobile applications.' },
    { question: 'How much does it cost to start a project?', answer: 'Costs vary depending on the scope of the project.' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    
    try {
      setSubmitting(true);
      await publicApi.submitContact({
        name: form.name,
        email: form.email,
        phone: form.phone,
        company: form.company,
        subject: form.subject || 'Website enquiry',
        message: form.message,
      });
      setSuccess(true);
      setForm({ name: '', email: '', company: '', phone: '', subject: '', message: '' });
      toast.success('Message sent successfully!');
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Failed to send message. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f8f9fa] min-h-screen">
      {!hideHero && (
        <section className="relative w-full bg-[#031b4e] overflow-hidden lg:h-[500px] flex items-center">
          <div className="absolute inset-0 bg-gradient-to-r from-[#031b4e] to-[#0a327d] pointer-events-none" />
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 100% 50%, #1e40af 0%, transparent 50%)' }} />
          
          <div className="container-custom w-full relative z-10 grid lg:grid-cols-2 h-full items-center py-16 lg:py-0">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <div className="text-[#00e57c] font-bold text-sm tracking-wider uppercase mb-4">GET IN TOUCH</div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
                Let's Build Something <br />Amazing Together
              </h1>
              <p className="text-lg text-blue-100 max-w-lg mb-8">
                Have a project in mind or need expert guidance? We're here to help you turn your ideas into reality.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#00e57c] text-[#00e57c]">
                    <FaCheck className="text-[10px]" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm">Quick Response</h4>
                    <p className="text-blue-200 text-xs">We typically respond within 24 hours</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#00e57c] text-[#00e57c]">
                    <FaCheck className="text-[10px]" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm">Free Consultation</h4>
                    <p className="text-blue-200 text-xs">Get expert advice for your project</p>
                  </div>
                </div>
              </div>
            </motion.div>
            
            <div className="hidden lg:flex relative justify-end h-full items-center">
              <div className="w-[450px] h-[350px] bg-gradient-to-tr from-blue-500/20 to-blue-300/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-blue-400/20 shadow-2xl relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/50 flex flex-col items-center">
                  <FaRocket className="text-6xl mb-4 text-[#00e57c]/80" />
                  <span className="text-lg font-bold">Innovation Awaits</span>
                </div>
                
                <div className="absolute -bottom-6 -left-12 bg-white rounded-xl p-4 shadow-xl flex items-center gap-4 animate-bounce" style={{animationDuration: '3s'}}>
                  <div>
                    <div className="font-bold text-gray-900 text-sm">We're ready to help!</div>
                    <div className="text-xs text-gray-500">Your success is our mission.</div>
                  </div>
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center overflow-hidden">
                        <FaUser className="text-gray-400 text-xs" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="absolute top-10 right-10 text-white animate-pulse">
                  <FaPaperPlane className="text-4xl text-blue-300" />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section-padding container-custom py-16" id="contact-form">
        <div className="grid lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                <FaPaperPlane />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Send Us a Message</h2>
            </div>
            <p className="text-gray-500 mb-8 text-sm">Fill out the form below and we'll get back to you shortly.</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {success ? (
                <div className="bg-green-50 text-green-700 p-4 rounded-lg font-bold text-center">
                  Message sent successfully!
                </div>
              ) : null}
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Your Name <span className="text-red-500">*</span></label>
                  <input type="text" required className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" placeholder="Enter your full name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Your Email <span className="text-red-500">*</span></label>
                  <input type="email" required className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" placeholder="Enter your email address" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Company Name</label>
                  <input type="text" className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" placeholder="Enter your company name" value={form.company} onChange={(e) => setForm({...form, company: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">Phone Number</label>
                  <input type="text" className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" placeholder="Enter your phone number" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Subject <span className="text-red-500">*</span></label>
                <input type="text" required className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" placeholder="What's this about?" value={form.subject} onChange={(e) => setForm({...form, subject: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Tell us about your project <span className="text-red-500">*</span></label>
                <textarea required className="w-full rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none" rows="5" placeholder="Describe your project, goals, and requirements..." value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} />
              </div>
              <button type="submit" disabled={submitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-lg flex items-center justify-center gap-2 transition-colors">
                <FaPaperPlane /> {submitting ? 'Sending...' : 'Send Message'} <FaArrowRight />
              </button>
              <div className="flex items-center justify-center gap-2 text-green-600 text-xs font-semibold mt-4">
                <FaCheck /> Your information is secure and will never be shared.
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="text-blue-600 text-xl"><FaUser /></div>
                <h3 className="text-xl font-bold text-gray-900">Contact Information</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-blue-100 hover:bg-blue-50/50 transition-colors">
                  <div className="bg-blue-100 text-blue-600 h-10 w-10 rounded-full flex items-center justify-center shrink-0">
                    <FaEnvelope />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900">Email Us</div>
                    <div className="text-xs text-gray-500">{settings.email || 'hello@appzmakers.com'}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-blue-100 hover:bg-blue-50/50 transition-colors">
                  <div className="bg-blue-100 text-blue-600 h-10 w-10 rounded-full flex items-center justify-center shrink-0">
                    <FaPhone />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900">Call Us</div>
                    <div className="text-xs text-gray-500">{settings.phone || '+91 89397 17424'}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-blue-100 hover:bg-blue-50/50 transition-colors">
                  <div className="bg-blue-100 text-blue-600 h-10 w-10 rounded-full flex items-center justify-center shrink-0">
                    <FaWhatsapp />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900">WhatsApp</div>
                    <div className="text-xs text-gray-500">{settings.whatsapp || '+91 89397 17424'}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-blue-100 hover:bg-blue-50/50 transition-colors">
                  <div className="bg-blue-100 text-blue-600 h-10 w-10 rounded-full flex items-center justify-center shrink-0">
                    <FaClock />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900">Business Hours</div>
                    <div className="text-xs text-gray-500">Mon - Sat: 9:30 AM - 6:30 PM<br/>Sunday: Closed</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#f0fdf4] rounded-2xl border border-green-100 p-8 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-200/50 rounded-full blur-3xl -mr-16 -mt-16" />
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600 mb-4 relative z-10">
                <FaCalendarDays className="text-xl" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2 relative z-10">Prefer a quick conversation?</h4>
              <p className="text-sm text-gray-600 mb-6 relative z-10">Book a free consultation call with our experts.</p>
              <Link
                to="/consultation"
                className="bg-[#10b981] hover:bg-[#059669] text-white font-bold py-3 px-6 rounded-lg w-full flex items-center justify-center gap-2 transition-colors relative z-10"
              >
                <FaCalendarDays /> Book a Call <FaArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-custom pb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-gray-900">Our Office Locations</h2>
          <div className="h-1 w-10 bg-green-500 mx-auto mt-2 rounded"></div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
              <FaBuilding className="text-xl" />
            </div>
            <h4 className="font-bold text-gray-900 mb-4">India - Head Office</h4>
            <p className="text-sm text-gray-500 mb-6 min-h-[60px]">
              AppZ Makers Software Private Limited<br/>
              No. 123, First Floor, Anna Salai,<br/>
              Chennai - 600006, Tamil Nadu, India
            </p>
            <a href="#" className="text-blue-600 font-bold text-sm flex items-center gap-2 hover:text-blue-700">
              Get Directions <FaArrowRight />
            </a>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="h-12 w-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-6">
              <FaBuilding className="text-xl" />
            </div>
            <h4 className="font-bold text-gray-900 mb-4">Sri Lanka Office</h4>
            <p className="text-sm text-gray-500 mb-6 min-h-[60px]">
              AppZ Makers (Pvt) Ltd<br/>
              Level 5, No. 28, Duplication Road,<br/>
              Colombo 04, Sri Lanka
            </p>
            <a href="#" className="text-blue-600 font-bold text-sm flex items-center gap-2 hover:text-blue-700">
              Get Directions <FaArrowRight />
            </a>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
              <FaLocationDot className="text-xl" />
            </div>
            <h4 className="font-bold text-gray-900 mb-4">USA Office</h4>
            <p className="text-sm text-gray-500 mb-6 min-h-[60px]">
              AppZ Makers Inc<br/>
              2100 Ross Avenue, Suite 2200,<br/>
              Dallas, TX 75201, USA
            </p>
            <a href="#" className="text-blue-600 font-bold text-sm flex items-center gap-2 hover:text-blue-700">
              Get Directions <FaArrowRight />
            </a>
          </div>
        </div>
      </section>

      <section className="container-custom pb-16">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h3>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
                  <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors">
                    <span className="font-bold text-sm text-gray-900">{faq.question}</span>
                    <FaChevronDown className={`text-blue-600 text-xs transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="p-4 pt-0 text-sm text-gray-500 border-t border-gray-100">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Other Ways to Connect</h3>
            <p className="text-sm text-gray-500 mb-6">Reach out to us on our social platforms.</p>
            
            <div className="flex gap-4 mb-10">
              {[
                { icon: FaLinkedin, color: 'text-blue-700' },
                { icon: FaFacebook, color: 'text-blue-600' },
                { icon: FaTwitter, color: 'text-sky-500' },
                { icon: FaInstagram, color: 'text-pink-600' },
                { icon: FaYoutube, color: 'text-red-600' }
              ].map((Social, i) => (
                <a key={i} href="#" className="h-10 w-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 hover:shadow-sm transition-all">
                  <Social.icon className={`${Social.color}`} />
                </a>
              ))}
            </div>
            
            <div className="mt-auto border-t border-gray-100 pt-6 relative">
              <div className="absolute top-0 left-0 w-10 h-1 bg-green-500 rounded-b" />
              <h4 className="font-bold text-gray-900 mb-2">Download Company Profile</h4>
              <p className="text-sm text-gray-500 mb-4">Learn more about AppZ Makers and our capabilities.</p>
              <button className="border border-blue-200 text-blue-600 hover:bg-blue-50 font-bold py-2.5 px-5 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors w-fit">
                <FaDownload /> Download PDF <FaArrowRight />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="container-custom pb-20">
        <div className="bg-[#0b6534] rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 0% 100%, #10b981 0%, transparent 50%)' }} />
          
          <div className="flex items-center gap-6 relative z-10">
            <div className="h-16 w-16 bg-white rounded-full flex items-center justify-center shrink-0 shadow-lg">
              <FaRocket className="text-blue-600 text-2xl" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">Ready to Start Your Project?</h2>
              <p className="text-green-100">Let's discuss how we can help you achieve your business goals.</p>
            </div>
          </div>
          
          <Link 
            to="/project-enquiry"
            className="bg-white text-green-700 hover:bg-gray-50 font-bold py-3 px-8 rounded-xl shadow-lg whitespace-nowrap transition-colors relative z-10 flex items-center justify-center">
            Let's Work Together <FaArrowRight className="inline ml-2" />
          </Link>
        </div>
      </section>
    </div>
  );
}

export function ProjectEnquiryPage() {
  const [form, setForm] = useState({ business_name: '', contact_name: '', email: '', phone: '', project_type: '', budget: '', timeline: '', description: '' });
  const [file, setFile] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('attachment', file);
    await publicApi.submitProjectEnquiry(fd);
    setSuccess(true);
  };

  return (
    <section className="section-padding">
      <div className="container-custom max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-8">Project Enquiry</h1>
        <form onSubmit={handleSubmit} className="card p-8">
          {success ? <p className="text-accent-600 font-semibold text-center py-8">Enquiry submitted!</p> : (
            <div className="grid md:grid-cols-2 gap-4">
              {Object.entries({ business_name: 'Business Name', contact_name: 'Contact Name', email: 'Email', phone: 'Phone', project_type: 'Project Type', budget: 'Budget', timeline: 'Timeline' }).map(([key, label]) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <input type={key === 'email' ? 'email' : 'text'} required={key === 'business_name' || key === 'email'} className="input-field"
                    value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="label">Description</label>
                <textarea className="input-field" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <label className="label">Attachment</label>
                <input type="file" className="input-field" onChange={(e) => setFile(e.target.files[0])} />
              </div>
              <div className="md:col-span-2"><button type="submit" className="btn-primary w-full">Submit Enquiry</button></div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}

export function QuotationPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    country_code: 'LK',
    phone_local: '',
    company: '',
    project_title: '',
    currency: 'LKR',
    budget: '',
    timeline: '',
    requirements: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [file, setFile] = useState(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const selectedCountry = findCountryByCode(form.country_code);

  const sanitizeBudgetInput = (value) =>
    String(value ?? '').replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 15);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleCountryChange = (code) => {
    const country = findCountryByCode(code);
    setForm((prev) => ({
      ...prev,
      country_code: code,
      currency: country.currency,
      phone_local: code === prev.country_code ? prev.phone_local : '',
    }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.country_code;
      delete next.phone_local;
      delete next.currency;
      return next;
    });
  };

  const validateForm = () => {
    const errors = {};
    const name = String(form.name || '').trim();
    if (!name) errors.name = 'Full name is required.';
    else if (name.length < 2) errors.name = 'Name must be at least 2 characters.';

    const email = String(form.email || '').trim();
    if (!email) errors.email = 'Email is required.';
    else if (!isValidEmail(email)) errors.email = EMAIL_HELP;

    const phoneError = validateInternationalPhone(selectedCountry.dialCode, form.phone_local);
    if (phoneError) errors.phone_local = phoneError;

    const requirements = String(form.requirements || '').trim();
    if (!requirements) errors.requirements = 'Please describe your project requirements.';
    else if (requirements.length < 10) {
      errors.requirements = 'Please describe your requirements in at least 10 characters.';
    }

    const budgetRaw = String(form.budget || '').trim();
    if (budgetRaw) {
      const parsed = Number(budgetRaw);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        errors.budget = 'Please enter a valid budget amount.';
      }
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      toast.error(Object.values(errors)[0]);
      return;
    }
    setFieldErrors({});

    const phone = buildInternationalPhone(selectedCountry.dialCode, form.phone_local);
    const budgetValue = String(form.budget || '').trim();

    try {
      setSubmitting(true);
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('email', form.email.trim());
      fd.append('phone', phone);
      fd.append('company', form.company?.trim() || '');
      fd.append('project_title', form.project_title?.trim() || 'Project quotation request');
      fd.append('requirements', form.requirements.trim());
      fd.append('country', selectedCountry.name);
      fd.append('currency', form.currency);
      if (budgetValue) fd.append('project_budget', budgetValue);
      if (form.timeline?.trim()) fd.append('timeline', form.timeline.trim());
      if (file) fd.append('srs_file', file);

      await publicApi.submitQuotation(fd);
      setSuccess(true);
      toast.success('Quotation request submitted!');
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Failed to submit quotation request. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const phonePlaceholder =
    selectedCountry.code === 'LK'
      ? '771234567 or 0771234567'
      : selectedCountry.code === 'US' || selectedCountry.code === 'CA'
        ? '5551234567'
        : selectedCountry.dialCode
          ? 'Phone number without country code'
          : '+1234567890 (full international number)';

  return (
    <section className="section-padding">
      <div className="container-custom max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-2">Request Quotation</h1>
        <p className="text-center text-muted mb-8 text-sm">
          Select your country for phone and budget currency. We work with clients worldwide.
        </p>
        <form onSubmit={handleSubmit} className="card p-8" noValidate>
          {success ? (
            <p className="text-accent-600 font-semibold text-center py-8">
              Request submitted! We will review and get back to you.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Full name <span className="text-rose-500">*</span></label>
                  <input
                    required
                    className={`input-field${fieldErrors.name ? ' border-rose-500' : ''}`}
                    value={form.name}
                    onChange={(e) => setField('name', e.target.value)}
                    placeholder="Your name"
                  />
                  {fieldErrors.name && <p className="mt-1 text-xs text-rose-500">{fieldErrors.name}</p>}
                </div>
                <div>
                  <label className="label">Email <span className="text-rose-500">*</span></label>
                  <input
                    type="email"
                    required
                    className={`input-field${fieldErrors.email ? ' border-rose-500' : ''}`}
                    value={form.email}
                    onChange={(e) => setField('email', e.target.value)}
                    placeholder="you@company.com"
                  />
                  {fieldErrors.email ? (
                    <p className="mt-1 text-xs text-rose-500">{fieldErrors.email}</p>
                  ) : (
                    <p className="mt-1 text-xs text-gray-400">{EMAIL_HELP}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="label">Country <span className="text-rose-500">*</span></label>
                <CountrySelect
                  value={form.country_code}
                  valueKey="code"
                  onChange={(code) => handleCountryChange(code)}
                />
                <p className="mt-1 text-xs text-gray-400">
                  Sets your phone format and default budget currency ({selectedCountry.currency}).
                </p>
              </div>

              <div>
                <label className="label">Phone <span className="text-rose-500">*</span></label>
                <div className="flex gap-2">
                  {selectedCountry.dialCode ? (
                    <span className="input-field flex w-24 shrink-0 items-center justify-center bg-slate-50 text-sm font-semibold text-primary-800">
                      {selectedCountry.dialCode}
                    </span>
                  ) : null}
                  <input
                    type="tel"
                    required
                    className={`input-field flex-1${fieldErrors.phone_local ? ' border-rose-500' : ''}`}
                    value={form.phone_local}
                    onChange={(e) => {
                      const allowPlus = !selectedCountry.dialCode;
                      setField(
                        'phone_local',
                        sanitizePhoneDigits(e.target.value, { allowLeadingPlus: allowPlus })
                      );
                    }}
                    placeholder={phonePlaceholder}
                    inputMode="tel"
                  />
                </div>
                {fieldErrors.phone_local ? (
                  <p className="mt-1 text-xs text-rose-500">{fieldErrors.phone_local}</p>
                ) : (
                  <p className="mt-1 text-xs text-gray-400">
                    {selectedCountry.dialCode
                      ? `Example: ${selectedCountry.dialCode}771234567`
                      : 'Enter your full number with country code, e.g. +14155552671'}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Company</label>
                <input
                  className="input-field"
                  value={form.company}
                  onChange={(e) => setField('company', e.target.value)}
                  placeholder="Company name (optional)"
                />
              </div>

              <div>
                <label className="label">Project title</label>
                <input
                  className="input-field"
                  value={form.project_title}
                  onChange={(e) => setField('project_title', e.target.value)}
                  placeholder="e.g. E-commerce platform rebuild"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Budget currency</label>
                  <select
                    className="input-field"
                    value={form.currency}
                    onChange={(e) => setField('currency', e.target.value)}
                  >
                    {CURRENCY_OPTIONS.map((c) => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Your budget</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    className={`input-field${fieldErrors.budget ? ' border-rose-500' : ''}`}
                    value={form.budget}
                    onChange={(e) => setField('budget', sanitizeBudgetInput(e.target.value))}
                    placeholder={`Enter amount in ${form.currency}`}
                  />
                  {fieldErrors.budget ? (
                    <p className="mt-1 text-xs text-rose-500">{fieldErrors.budget}</p>
                  ) : (
                    <p className="mt-1 text-xs text-gray-400">
                      Enter your estimated project budget in {form.currency}.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="label">Timeline</label>
                <input
                  className="input-field"
                  value={form.timeline}
                  onChange={(e) => setField('timeline', e.target.value)}
                  placeholder="e.g. 3–6 months, Q4 2026"
                />
              </div>

              <div>
                <label className="label">Requirements <span className="text-rose-500">*</span></label>
                <textarea
                  required
                  className={`input-field${fieldErrors.requirements ? ' border-rose-500' : ''}`}
                  rows={4}
                  value={form.requirements}
                  onChange={(e) => setField('requirements', e.target.value)}
                  placeholder="Describe goals, features, integrations, and any constraints…"
                />
                {fieldErrors.requirements && (
                  <p className="mt-1 text-xs text-rose-500">{fieldErrors.requirements}</p>
                )}
              </div>

              <div>
                <label className="label">Upload SRS (PDF)</label>
                <input
                  type="file"
                  accept=".pdf"
                  className="input-field"
                  onChange={(e) => setFile(e.target.files[0])}
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full">
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
