import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import { resolveTechnologyItems } from '../../utils/technologyResolver';

function TechCard({ item, index }) {
  const Icon = item.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: Math.min(index * 0.02, 0.2), duration: 0.3 }}
      className="group flex h-[90px] w-full flex-col items-center justify-center rounded-2xl border border-[#E8EEF8] bg-white px-2 py-2.5 shadow-[0_4px_14px_rgba(15,31,68,0.05)] transition-all duration-[250ms] ease-out hover:-translate-y-1.5 hover:shadow-[0_14px_28px_rgba(15,61,222,0.12)]"
    >
      {Icon ? (
        <Icon
          className="mb-1.5 text-[26px] transition-transform duration-[250ms] ease-out group-hover:scale-110"
          style={{ color: item.color || '#0A1F44' }}
          aria-hidden
        />
      ) : null}
      <p className="truncate text-center text-[12px] font-semibold leading-tight text-[#0A1F44]">
        {item.name}
      </p>
    </motion.article>
  );
}

function normalizeItems(items) {
  if (!items?.length) return [];
  if (typeof items[0] === 'object' && items[0]?.name) {
    return items.filter((item) => item?.name);
  }
  return resolveTechnologyItems(items);
}

export default function ServiceDetailsTechnologies({ items }) {
  const technologies = normalizeItems(items);

  if (!technologies.length) return null;

  return (
    <section className="bg-white py-20 md:py-24">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
            Tech Stack
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] md:text-4xl">
            Technologies We Use
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-slate-500 md:text-base">
            We use modern technologies to build scalable, secure, high-performance, and
            future-ready digital solutions.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
          {technologies.map((item, index) => (
            <TechCard key={`${item.name}-${index}`} item={item} index={index} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            to="/technologies"
            className="inline-flex items-center gap-2 text-[15px] font-semibold text-primary-600 transition-colors hover:text-primary-800"
          >
            View All Technologies
            <FaArrowRight className="text-[11px]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
