import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FaPaperPlane } from 'react-icons/fa6';
import { publicApi } from '../../api/services';
import { getApiErrorMessage, isValidEmail, EMAIL_HELP } from '../../utils/apiError';
import { fadeUp, viewport } from './motion';
import SectionTitle from './SectionTitle';

export default function NewsletterBanner() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email) return;
    if (!isValidEmail(email)) {
      toast.error(EMAIL_HELP);
      return;
    }
    setLoading(true);
    try {
      await publicApi.submitNewsletter({ email, source: 'homepage' });
      toast.success('Thank you for subscribing to our newsletter!');
      setEmail('');
    } catch (err) {
      const msg = err?.response?.data?.message || '';
      if (err?.response?.status === 409 || /already subscribed/i.test(msg)) {
        toast.error('You are already subscribed to our newsletter.');
      } else {
        toast.error(getApiErrorMessage(err, 'Unable to subscribe right now. Please try again.'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-padding !py-16 bg-white">
      <div className="container-custom">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-accent-400 to-accent-500 px-6 py-14 text-center shadow-2xl shadow-accent-400/25 sm:px-12"
        >
          <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 right-0 h-56 w-56 rounded-full bg-primary-700/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <SectionTitle title="Stay Connected" highlight="Connected" align="center" size="md" />
            <p className="mt-3 text-primary-900/80">
              Subscribe to our newsletter for the latest insights on technology, design, and digital growth.
            </p>
            <form onSubmit={submit} className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full flex-1 rounded-xl border-0 px-4 py-4 text-slate-800 outline-none ring-2 ring-transparent focus:ring-white/70"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary-900 px-6 py-4 font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary-800 disabled:opacity-60"
              >
                {loading ? 'Subscribing...' : <>Subscribe <FaPaperPlane className="text-xs" /></>}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
