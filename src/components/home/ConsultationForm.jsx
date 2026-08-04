import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLocationDot, FaPhone } from 'react-icons/fa6';
import { publicApi } from '../../api/services';
import { fadeLeft, fadeRight, fadeUp, viewport } from './motion';

export default function ConsultationForm() {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await publicApi.submitConsultation(data);
      toast.success('Consultation request submitted!');
      reset();
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
                <a href="tel:+15551234567" className="text-muted hover:text-primary-600">+1 (555) 123-4567</a>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5">
              <FaEnvelope className="mt-1 text-xl text-primary-600" />
              <div>
                <div className="font-bold text-primary-900">Email</div>
                <a href="mailto:info@appzmakers.com" className="text-muted hover:text-primary-600">info@appzmakers.com</a>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5">
              <FaLocationDot className="mt-1 text-xl text-primary-600" />
              <div>
                <div className="font-bold text-primary-900">Office</div>
                <p className="text-muted">123 Tech Park, Silicon Valley, CA 94025</p>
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
                <input id="phone" className="input-field" {...register('phone')} placeholder="+1 (555) 000-0000" />
              </div>
              <div>
                <label className="label" htmlFor="business">Company</label>
                <input id="business" className="input-field" {...register('business')} placeholder="Company name" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="preferred_date">Preferred Date</label>
                <input id="preferred_date" type="date" className="input-field" {...register('preferred_date')} />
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
