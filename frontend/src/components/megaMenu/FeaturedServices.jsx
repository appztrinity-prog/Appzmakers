import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import DynamicIcon from '../ui/DynamicIcon';

export default function FeaturedServices({ category }) {
  if (!category) return null;

  const items = category.serviceLinks || [];
  const catalogHref = category.catalogPath || '/services';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={category.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.12 }}
      >
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
            <DynamicIcon name={category.icon || 'FaCode'} className="text-base" />
          </span>
          <div>
            <Link to={catalogHref} className="group block">
              <h3 className="text-[18px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#1D4ED8]">
                {category.label}
              </h3>
            </Link>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-500 line-clamp-3">
              {category.description}
            </p>
          </div>
        </div>

        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
          Services
        </p>

        {items.length === 0 ? (
          <p className="text-[13px] text-slate-500">
            No services in this category yet.{' '}
            <Link to={catalogHref} className="font-semibold text-[#1D4ED8] hover:underline">
              View all services
            </Link>
          </p>
        ) : (
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.slug || item.title}>
                <Link
                  to={item.href || `/services/${item.slug}`}
                  className="group flex items-center justify-between rounded-lg px-3 py-2.5 transition-colors hover:bg-[#F8FAFC]"
                >
                  <span className="text-[14px] font-semibold text-slate-800 transition-colors group-hover:text-[#1D4ED8]">
                    {item.title}
                  </span>
                  <FaArrowRight className="text-[10px] text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-[#1D4ED8]" />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {category.totalServices > items.length && (
          <Link
            to={catalogHref}
            className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D4ED8] hover:text-[#0F3DDE]"
          >
            View all {category.totalServices} services
            <FaArrowRight className="text-[10px]" />
          </Link>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
