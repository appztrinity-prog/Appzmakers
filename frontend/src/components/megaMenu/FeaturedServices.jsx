import { motion, AnimatePresence } from 'framer-motion';

const PREVIEW_LIMIT = 5;

export default function FeaturedServices({ category }) {
  if (!category) return null;

  const items = (category.featuredServices || []).slice(0, PREVIEW_LIMIT);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={category.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.12 }}
      >
        <h3 className="text-[16px] font-bold leading-snug text-slate-900">
          {category.label}
        </h3>
        <p className="mt-1.5 text-[13px] leading-snug text-slate-500 line-clamp-2">
          {category.description}
        </p>

        <p className="mb-3 mt-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
          Featured Services
        </p>

        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.slug || item.title}>
              <div className="group cursor-default">
                <p className="text-[14px] font-semibold leading-snug text-slate-800 transition-colors group-hover:text-[#1D4ED8]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[12px] leading-snug text-slate-500 line-clamp-1">
                  {item.desc}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </motion.div>
    </AnimatePresence>
  );
}
