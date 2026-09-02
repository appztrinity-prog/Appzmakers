import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';

const PREVIEW_LIMIT = 5;

function itemHref(item, fallback) {
  if (item?.href) return item.href;
  if (item?.slug) return `/services/${item.slug}`;
  return fallback;
}

export default function BusinessSolutions({ category }) {
  if (!category) return null;

  const catalogHref = category.catalogPath || '/services';
  const portfolioHref = category.portfolioPath || catalogHref;
  const items = (category.businessSolutions || []).slice(0, PREVIEW_LIMIT);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={category.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.12 }}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
            Business Solutions
          </p>
          <Link
            to={catalogHref}
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-[#1D4ED8] transition-colors hover:text-[#0F3DDE]"
          >
            View Category
            <FaArrowRight className="text-[9px]" />
          </Link>
        </div>

        {items.length === 0 ? (
          <p className="text-[13px] text-slate-500">
            See how our services deliver measurable business outcomes.
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.title}>
                <Link to={itemHref(item, portfolioHref)} className="group block">
                  <p className="text-[14px] font-semibold leading-snug text-slate-800 transition-colors group-hover:text-[#22C55E]">
                    {item.title}
                  </p>
                  {item.desc && (
                    <p className="mt-0.5 text-[12px] leading-snug text-slate-500 line-clamp-1">
                      {item.desc}
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
