import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import FormattedText from '../ui/FormattedText';

export default function ServiceDetailsHero({ hero, serviceName, compactTop = false }) {
  if (!hero) return null;

  return (
    <section className="relative overflow-hidden bg-white">
      <div
        className={`container-custom relative grid items-center gap-12 pb-24 md:pb-28 lg:grid-cols-2 lg:gap-16 lg:pb-32 ${
          compactTop ? 'pt-8 md:pt-10' : 'pt-32 md:pt-36 lg:pt-40'
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-primary-600">
            {serviceName}
          </p>
          <h1 className="max-w-xl text-3xl font-extrabold leading-tight text-[#0A1F44] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]">
            {hero.heading}
          </h1>
          <FormattedText
            as="p"
            variant="short"
            className="mt-5 max-w-lg text-base text-slate-500 sm:text-lg"
            text={hero.description}
          />

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={hero.primaryCta?.path || '/consultation'}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-primary-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary-600/25 transition-all hover:-translate-y-0.5 hover:from-accent-400 hover:to-accent-500"
            >
              {hero.primaryCta?.label || 'Book Consultation'}
              <FaArrowRight className="text-xs" />
            </Link>
            <Link
              to={hero.secondaryCta?.path || '/quotation'}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-primary-600 bg-white px-6 py-3.5 text-sm font-semibold text-primary-700 transition-all hover:-translate-y-0.5 hover:bg-primary-600 hover:text-white"
            >
              {hero.secondaryCta?.label || 'Request Quote'}
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative"
        >
          <div className="overflow-hidden rounded-[1.5rem] border border-[#E8EEF8] shadow-[0_24px_60px_rgba(15,61,222,0.12)]">
            <img
              src={hero.image}
              alt={serviceName}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="absolute -bottom-5 left-4 right-4 grid grid-cols-3 gap-2 sm:left-6 sm:right-auto sm:gap-3">
            {(hero.floats || []).map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#E8EEF8] bg-white px-3 py-3 text-center shadow-xl sm:px-4"
              >
                <p className="text-lg font-extrabold text-[#0F3DDE] sm:text-xl">{item.value}</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:text-[11px]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
