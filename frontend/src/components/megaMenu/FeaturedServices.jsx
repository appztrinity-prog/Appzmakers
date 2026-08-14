import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const PREVIEW_LIMIT = 5;

export default function FeaturedServices({ category }) {
  if (!category) return null;

  const items = (category.featuredServices || []).slice(0, PREVIEW_LIMIT);
  const detailHref = category.portfolioPath || '/services';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={category.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.12 }}
      >
        <Link to={detailHref} className="group block">
          <h3 className="text-[16px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#1D4ED8]">
            {category.label}
          </h3>
          <p className="mt-1.5 text-[13px] leading-snug text-slate-500 line-clamp-2">
            {category.description}
          </p>
        </Link>

        <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
          Featured Services
        </p>

        {items.length === 0 ? (
          <p className="text-[13px] text-slate-500">
            Explore full details for this service on the services page.
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.slug || item.title}>
                <Link to={detailHref} className="group block cursor-pointer">
                  <p className="text-[14px] font-semibold leading-snug text-slate-800 transition-colors group-hover:text-[#1D4ED8]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-snug text-slate-500 line-clamp-1">
                    {item.desc}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Link
          to={detailHref}
          className="mt-5 inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D4ED8] hover:text-[#0F3DDE]"
        >
          Learn more about {category.label} →
        </Link>
      </motion.div>
    </AnimatePresence>
  );
}
