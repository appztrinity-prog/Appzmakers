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
        <div className="mb-2.5 flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#0c2e8a] dark:bg-blue-950/70 dark:text-blue-400">
            <DynamicIcon name={category.icon || 'FaCode'} className="text-sm" />
          </span>
          <div className="min-w-0">
            <Link to={catalogHref} className="group block">
              <h3 className="truncate text-base font-bold leading-snug text-[#0c2e8a] transition-colors group-hover:text-[#0c2e8a] dark:text-blue-400 dark:group-hover:text-accent-400">
                {category.label}
              </h3>
            </Link>
            <p className="mt-0.5 text-[12.5px] leading-normal text-slate-500 dark:text-slate-400 line-clamp-1">
              {category.description}
            </p>
          </div>
        </div>

        <div className="mb-2.5 border-b border-slate-100 dark:border-slate-800" />

        {items.length === 0 ? (
          <p className="px-1 py-2 text-[13px] text-slate-500 dark:text-slate-400">
            No services in this category yet.{' '}
            <Link to={catalogHref} className="font-semibold text-[#0c2e8a] dark:text-blue-400 hover:underline">
              View all services
            </Link>
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.slug || item.title}>
                <Link
                  to={item.href || `/services/${item.slug}`}
                  className="group flex items-center justify-between rounded-xl px-3 py-2 transition-colors hover:bg-[#F8FAFC] dark:hover:bg-slate-800/75"
                >
                  <span className="truncate text-[14px] font-semibold text-slate-800 transition-colors group-hover:text-[#0c2e8a] dark:text-slate-100 dark:group-hover:text-accent-400">
                    {item.title}
                  </span>
                  <FaArrowRight className="shrink-0 text-[10px] text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-[#0c2e8a] dark:text-slate-500 dark:group-hover:text-accent-400" />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {category.totalServices > items.length && (
          <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
            <Link
              to={catalogHref}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0c2e8a] hover:text-[#0c2e8a] dark:text-accent-400 dark:hover:text-accent-300"
            >
              View all {category.totalServices} services
              <FaArrowRight className="text-[9px]" />
            </Link>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
