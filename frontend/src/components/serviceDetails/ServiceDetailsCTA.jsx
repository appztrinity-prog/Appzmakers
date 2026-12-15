import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaRocket } from 'react-icons/fa6';

export default function ServiceDetailsCTA({ cta }) {
  if (!cta) return null;

  return (
    <section className="bg-slate-50 py-16 md:py-20 dark:bg-[#071124]">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#50d8af] via-[#3fd0a5] to-[#27b88e] px-6 py-12 shadow-[0_28px_70px_-24px_rgba(39,184,142,0.55)] sm:px-10 md:px-14 md:py-16"
        >
          {/* Architectural dot-grid texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.1]"
            style={{
              backgroundImage: 'radial-gradient(#0c2e8a 1.25px, transparent 1.25px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* Diagonal frosted-glass ribbon artifact (left) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-white/15"
            style={{ clipPath: 'polygon(0 0, 72% 0, 42% 100%, 0 100%)' }}
          />

          {/* Precision geometric orbital SVG rings (right) */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 opacity-20"
            viewBox="0 0 280 280"
            fill="none"
          >
            <circle cx="140" cy="140" r="122" stroke="#0c2e8a" strokeWidth="1.25" strokeDasharray="6 8" />
            <circle cx="140" cy="140" r="82" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.8" />
            <circle cx="140" cy="18" r="4.5" fill="#0c2e8a" />
            <circle cx="262" cy="140" r="4" fill="#ffffff" />
          </svg>

          {/* Soft ambient white glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-white/30 blur-3xl"
          />

          <div className="relative z-10 flex flex-col items-center justify-between gap-8 text-center lg:flex-row lg:text-left">
            <div className="flex flex-col items-center gap-5 lg:flex-row lg:items-start">
              <div className="logo-light-badge flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white shadow-xl shadow-[#0c2e8a]/15 ring-4 ring-white/40">
                <FaRocket className="text-2xl !text-[#0c2e8a]" />
              </div>

              <div className="max-w-2xl">
                <h2 className="text-2xl font-extrabold leading-tight tracking-tight !text-[#0c2e8a] sm:text-3xl md:text-4xl">
                  {cta.heading}
                </h2>
                {cta.description && (
                  <p className="mt-3 text-base font-medium leading-relaxed !text-[#0c2e8a]/85 sm:text-lg">
                    {cta.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-center gap-3.5 lg:justify-end">
              <Link
                to={cta.primaryPath || '/consultation'}
                className="inline-flex items-center gap-2 rounded-full bg-[#0c2e8a] px-7 py-3.5 text-sm font-bold !text-white shadow-xl shadow-[#0c2e8a]/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#09236b]"
              >
                {cta.primaryLabel || 'Book Consultation'}
                <FaArrowRight className="text-xs" />
              </Link>
              <Link
                to={cta.secondaryPath || '/contact'}
                className="logo-light-badge inline-flex items-center gap-2 rounded-full border border-[#0c2e8a]/15 bg-white/90 px-7 py-3.5 text-sm font-bold !text-[#0c2e8a] shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white"
              >
                {cta.secondaryLabel || 'Request Quote'}
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
