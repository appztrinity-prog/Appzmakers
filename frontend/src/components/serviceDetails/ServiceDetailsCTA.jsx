import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';

export default function ServiceDetailsCTA({ cta }) {
  if (!cta) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0c2e8a] via-[#0c2e8a] to-[#0c2e8a] py-20 md:py-24">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-16 top-0 h-64 w-64 rounded-full bg-[#50d8af]/20 blur-3xl" />
        <div className="absolute bottom-0 left-10 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="container-custom relative text-center"
      >
        <h2 className="mx-auto max-w-2xl text-3xl font-extrabold text-white md:text-4xl">
          {cta.heading}
        </h2>
        {cta.description && (
          <p className="mx-auto mt-4 max-w-xl text-base text-white/70">{cta.description}</p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to={cta.primaryPath || '/consultation'}
            className="inline-flex items-center gap-2 rounded-xl bg-[#50d8af] px-6 py-3.5 text-sm font-bold text-[#0c2e8a] shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5 hover:brightness-105"
          >
            {cta.primaryLabel || 'Book Consultation'}
            <FaArrowRight className="text-xs" />
          </Link>
          <Link
            to={cta.secondaryPath || '/contact'}
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
          >
            {cta.secondaryLabel || 'Contact Us'}
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
