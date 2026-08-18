import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight, FaChevronRight } from 'react-icons/fa6';
import { useResourcesMegaMenu } from '../../hooks/useResourcesMegaMenu';

export default function ResourcesMegaMenu() {
  const { categories, quickLinks, isLoading } = useResourcesMegaMenu();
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
    <div
      className="grid h-full w-full select-none grid-cols-[260px_1fr_300px] gap-0 bg-[#FFFFFF] px-6 pb-5 pt-5"
      style={{ height: 'min(520px, calc(100vh - var(--navbar-height)))' }}
    >
      <aside className="mega-scroll w-[260px] shrink-0 border-r border-slate-100 bg-white pr-4">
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
                  className="flex w-full h-11 items-center justify-between rounded-lg px-4 py-2.5 text-left text-[14px] transition-all duration-150 select-none group font-medium text-slate-700 hover:bg-[#EAF2FF] hover:text-[#1D4ED8] data-[active=true]:bg-[#EAF2FF] data-[active=true]:text-[#1D4ED8] data-[active=true]:font-bold"
                >
                  <span className="truncate">{cat.label}</span>
                  <FaChevronRight
                    className={`text-[10px] transition-all duration-200 ${
                      active
                        ? 'opacity-100 text-[#1D4ED8] translate-x-0.5'
                        : 'opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-slate-400'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <div className="mega-scroll flex flex-1 flex-col border-r border-slate-100 px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            className="flex flex-col"
          >
            <div className="mb-3 shrink-0">
              <h3 className="text-lg font-bold leading-snug text-[#1D4ED8]">{activeCategory.heading}</h3>
              <p className="mt-1 line-clamp-1 text-[13px] font-normal leading-normal text-slate-500">
                {activeCategory.description}
              </p>
            </div>

            <div className="mb-3 shrink-0 border-b border-slate-100" />

            <div className="space-y-3 pr-2">
              <div className="grid grid-cols-2 gap-3">
                {activeCategory.items.map((item) => (
                  <Link key={item.path} to={item.path} className="group cursor-pointer">
                    <h4 className="truncate text-[14px] font-bold leading-snug text-slate-800 transition-colors group-hover:text-[#1D4ED8]">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 line-clamp-1 text-[12px] leading-normal text-slate-500">
                      {item.desc}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="shrink-0 pt-2.5">
              <Link
                to={activeCategory.ctaPath}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1D4ED8] transition-colors hover:text-[#0F3DDE]"
              >
                {activeCategory.ctaLabel}
                <FaArrowRight className="text-[9px]" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <aside className="mega-scroll flex w-[300px] shrink-0 flex-col bg-white pl-4">
        <div className="pb-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Quick Links
          </p>
        </div>
        <ul className="space-y-2">
          {quickLinks.map((link) => (
            <li key={link.label}>
              <Link
                to={link.path}
                className="group flex items-center justify-between border-b border-slate-50 py-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:text-[#1D4ED8]"
              >
                <span>{link.label}</span>
                <FaArrowRight className="text-[9px] opacity-0 -translate-x-1 text-[#1D4ED8] transition-all group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
