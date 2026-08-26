import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCalendarCheck } from 'react-icons/fa6';
import { fadeUp, viewport } from './motion';

/** Home page strip pointing to the dedicated consultation booking page. */
export default function ConsultationForm() {
  return (
    <section className="section-padding bg-section">
      <div className="container-custom">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#061533] via-[#0a1f44] to-[#123a7a] px-6 py-12 text-white sm:px-12 sm:py-14"
        >
          <div className="pointer-events-none absolute -left-10 top-0 h-48 w-48 rounded-full bg-accent-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 right-0 h-56 w-56 rounded-full bg-primary-400/25 blur-3xl" />

          <div className="relative mx-auto max-w-2xl text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-accent-300">
              <FaCalendarCheck className="text-xl" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Book a free consultation
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
              Share your goals and get a clear roadmap, timeline, and delivery approach from our
              consultants.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/consultation" className="btn-accent">
                Book consultation <FaArrowRight className="text-xs" />
              </Link>
              <Link
                to="/quotation"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/5 px-6 py-3.5 font-semibold text-white backdrop-blur transition hover:bg-white hover:text-primary-900"
              >
                Request quote
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
