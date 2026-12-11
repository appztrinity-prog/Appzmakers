import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight, FaChevronRight } from 'react-icons/fa6';
import { useResourcesMegaMenu } from '../../hooks/useResourcesMegaMenu';

export default function ResourcesMegaMenu() {
  const { categories, isLoading } = useResourcesMegaMenu();
  const [activeId, setActiveId] = useState(categories[0]?.id);

  useEffect(() => {
    if (!categories.length) return;
    if (!categories.some((c) => c.id === activeId)) {
      setActiveId(categories[0].id);
    }
  }, [categories, activeId]);

  const activeCategory = categories.find((c) => c.id === activeId) || categories[0];

  if (isLoading && !categories.length) {
    return (
      <div className="flex h-[280px] items-center justify-center bg-white text-sm text-slate-500">
        Loading resources…
      </div>
    );
  }

  if (!activeCategory) {
    return (
      <div className="flex h-[280px] flex-col items-center justify-center gap-3 bg-white px-6 text-center">
        <p className="text-sm text-slate-500">No blogs or events published yet.</p>
      </div>
    );
  }

  return (
    <div className="grid w-full select-none grid-cols-[240px_1fr] gap-0 bg-[#FFFFFF] px-5 py-4 dark:bg-[#0c1830]">
      <aside className="w-[240px] shrink-0 border-r border-slate-100 bg-white pr-4 dark:border-slate-800 dark:bg-[#0c1830]">
        <div className="px-3 pb-2 pt-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Categories
          </p>
        </div>
        <ul className="space-y-1">
          {categories.map((cat) => {
            const active = cat.id === activeId;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveId(cat.id)}
                  onFocus={() => setActiveId(cat.id)}
                  onClick={() => setActiveId(cat.id)}
                  data-active={active}
                  className="flex w-full h-11 items-center justify-between rounded-lg px-3.5 py-2 text-left text-[14px] transition-all duration-150 select-none group font-medium text-slate-700 hover:bg-[#EAF2FF] hover:text-[#0c2e8a] data-[active=true]:bg-[#EAF2FF] data-[active=true]:text-[#0c2e8a] data-[active=true]:font-bold dark:text-slate-300 dark:hover:bg-blue-600/20 dark:hover:text-white dark:data-[active=true]:bg-blue-600/25 dark:data-[active=true]:text-white"
                >
                  <span className="truncate">{cat.label}</span>
                  <FaChevronRight
                    className={`shrink-0 text-[10px] transition-all duration-200 ${
                      active
                        ? 'opacity-100 text-[#0c2e8a] dark:text-accent-400 translate-x-0.5'
                        : 'opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-slate-400 dark:text-slate-400'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pl-5 pr-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14 }}
            className="flex flex-col"
          >
            <div className="mb-2.5 shrink-0">
              <h3 className="text-base font-bold leading-snug text-[#0c2e8a] dark:text-blue-400">
                {activeCategory.heading}
              </h3>
              <p className="mt-0.5 line-clamp-1 text-[12.5px] font-normal leading-normal text-slate-500 dark:text-slate-400">
                {activeCategory.description}
              </p>
            </div>

            <div className="mb-2.5 shrink-0 border-b border-slate-100 dark:border-slate-800" />

            <div>
              {activeCategory.items.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {activeCategory.items.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className="group flex flex-col rounded-xl px-3 py-2 transition-colors hover:bg-[#F8FAFC] dark:hover:bg-slate-800/75"
                    >
                      <h4 className="truncate text-[14px] font-bold leading-snug text-slate-800 transition-colors group-hover:text-[#0c2e8a] dark:text-slate-100 dark:group-hover:text-accent-400">
                        {item.title}
                      </h4>
                      <p className="mt-0.5 line-clamp-1 text-[12px] leading-normal text-slate-500 dark:text-slate-400">
                        {item.desc}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="px-1 py-2 text-[13px] text-slate-500 dark:text-slate-400">
                  Explore our community and social impact initiatives.
                </p>
              )}
            </div>

            <div className="mt-3 shrink-0 border-t border-slate-100 pt-2.5 dark:border-slate-800">
              <Link
                to={activeCategory.ctaPath}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0c2e8a] transition-colors hover:text-[#0c2e8a] dark:text-accent-400 dark:hover:text-accent-300"
              >
                {activeCategory.ctaLabel}
                <FaArrowRight className="text-[9px]" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
