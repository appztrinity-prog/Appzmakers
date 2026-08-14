import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLocationDot, FaPhone } from 'react-icons/fa6';
import { publicApi, homeApi } from '../../api/services';
import { fadeLeft, fadeRight, fadeUp, viewport } from './motion';

export default function ConsultationForm() {
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState([]);

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = settingsRes?.data?.data || settingsRes?.data || {};
  const address = settings.address || '';
  const city = settings.city || '';
  const state = settings.state || '';
  const country = settings.country || '';
  const postalCode = settings.postalCode || settings.postal_code || '';
  const phone =
    settings.phoneNumber || settings.phone || settings.phone_number || '';
  const contactEmail =
    settings.contactEmail || settings.email || settings.contact_email || '';
  const normalizedPhone = phone ? String(phone).replace(/[^\d+]/g, '') : '';

  const formattedAddress = [
    address,
    city,
    state,
    country,
    postalCode ? String(postalCode) : '',
  ]
    .filter(Boolean)
    .join(', ')
    .replace(/,\s*,/g, ', ');

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      preferredTime: '10:00',
      preferredLanguage: 'en',
      countryId: '',
    },
  });

  useEffect(() => {
    publicApi
      .getCountries({ limit: 100 })
      .then((res) => setCountries(res.data || []))
      .catch(() => setCountries([]));
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await publicApi.submitConsultation({
        fullName: data.name,
        email: data.email,
        phone: data.phone,
        companyName: data.business,
        countryId: Number(data.countryId),
        preferredDate: data.preferredDate,
        preferredTime: data.preferredTime,
        preferredLanguage: data.preferredLanguage || 'en',
        projectDescription: data.message,
        meetingPlatform: 'google_meet',
        customerTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      });
      toast.success('Consultation request submitted!');
      reset();
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.errors?.[0]?.msg ||
        'Something went wrong. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date().toISOString().slice(0, 10);

  return (
    <section className="section-padding bg-section">
      <div className="container-custom grid gap-12 lg:grid-cols-2">
        <motion.div variants={fadeLeft} initial="hidden" whileInView="show" viewport={viewport}>
          <span className="eyebrow">Consultation</span>
          <h2 className="section-title mt-5">Book a Free Consultation</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Tell us about your goals and we will help you define the right technology roadmap,
            timeline, and delivery approach for your project.
          </p>

          <div className="mt-8 space-y-5">
            <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5">
              <FaPhone className="mt-1 text-xl text-primary-600" />
              <div>
                <div className="font-bold text-primary-900">Phone</div>
                  {normalizedPhone ? (
                    <a
                      href={`tel:${normalizedPhone}`}
                      className="text-muted hover:text-primary-600"
                    >
                      {phone}
                    </a>
                  ) : (
                    <span className="text-muted">{phone || 'Phone not set'}</span>
                  )}
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5">
              <FaEnvelope className="mt-1 text-xl text-primary-600" />
              <div>
                <div className="font-bold text-primary-900">Email</div>
                  {contactEmail ? (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-muted hover:text-primary-600"
                    >
                      {contactEmail}
                    </a>
                  ) : (
                    <span className="text-muted">{contactEmail || 'Email not set'}</span>
                  )}
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5">
              <FaLocationDot className="mt-1 text-xl text-primary-600" />
              <div>
                <div className="font-bold text-primary-900">Office</div>
                  <p className="text-muted">{formattedAddress || 'Address not set'}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeRight} initial="hidden" whileInView="show" viewport={viewport}>
          <form onSubmit={handleSubmit(onSubmit)} className="card p-8">
            <motion.div variants={fadeUp} className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="name">Name</label>
                <input id="name" className="input-field" {...register('name', { required: true })} placeholder="Your name" />
              </div>
              <div>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" type="email" className="input-field" {...register('email', { required: true })} placeholder="you@company.com" />
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone</label>
                <input id="phone" className="input-field" {...register('phone', { required: true })} placeholder="+1 (555) 000-0000" />
              </div>
              <div>
                <label className="label" htmlFor="business">Company</label>
                <input id="business" className="input-field" {...register('business')} placeholder="Company name" />
              </div>
              <div>
                <label className="label" htmlFor="countryId">Country</label>
                <select id="countryId" className="input-field" {...register('countryId', { required: true })}>
                  <option value="">Select country</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.countryName || c.name}
                    </option>
                  ))}
                </select>
                {!countries.length && (
                  <p className="mt-1 text-xs text-muted">No consultant countries available yet.</p>
                )}
              </div>
              <div>
                <label className="label" htmlFor="preferredDate">Preferred Date</label>
                <input id="preferredDate" type="date" min={minDate} className="input-field" {...register('preferredDate', { required: true })} />
              </div>
              <div>
                <label className="label" htmlFor="preferredTime">Preferred Time</label>
                <input id="preferredTime" type="time" className="input-field" {...register('preferredTime', { required: true })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="message">Message</label>
                <textarea id="message" rows={4} className="input-field resize-none" {...register('message')} placeholder="Tell us about your project..." />
              </div>
            </motion.div>
            <button type="submit" disabled={loading} className="btn-primary mt-6 w-full !py-4">
              {loading ? 'Submitting...' : 'Submit Consultation Request'}
            </button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
