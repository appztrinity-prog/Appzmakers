import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa6';
import CategoryList from './CategoryList';
import FeaturedServices from './FeaturedServices';
import { useServicesMegaMenu } from '../../hooks/useServicesMegaMenu';

export default function MegaMenu() {
  const { categories, hasMore, total, isLoading } = useServicesMegaMenu();
  const [activeId, setActiveId] = useState(categories[0]?.id);

  useEffect(() => {
    if (!categories.length) return;
    if (!categories.some((c) => c.id === activeId)) {
      setActiveId(categories[0].id);
    }
  }, [categories, activeId]);

  const active = useMemo(
    () => categories.find((c) => c.id === activeId) || categories[0],
    [categories, activeId]
  );

  if (isLoading && !categories.length) {
    return (
      <div className="flex h-[280px] items-center justify-center bg-white text-sm text-slate-500">
        Loading services…
      </div>
    );
  }

  if (!active) {
    return (
      <div className="flex h-[280px] flex-col items-center justify-center gap-3 bg-white px-6 text-center">
        <p className="text-sm text-slate-500">No services available yet.</p>
        <Link to="/services" className="text-sm font-semibold text-[#0c2e8a]">
          View All Services <FaArrowRight className="ml-1 inline text-[10px]" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid w-full select-none grid-cols-[240px_1fr] gap-0 bg-[#FFFFFF] px-5 py-4 dark:bg-[#0c1830]">
      <div className="flex w-[240px] shrink-0 flex-col border-r border-slate-100 bg-white pr-4 dark:border-slate-800 dark:bg-[#0c1830]">
        <div className="px-3 pb-2 pt-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
            Categories
          </p>
        </div>
        <CategoryList
          categories={categories}
          activeId={activeId}
          onSelect={setActiveId}
        />
        <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <Link
            to="/services"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[13px] font-semibold text-[#0c2e8a] shadow-sm ring-1 ring-slate-200 transition-colors hover:bg-[#EFF6FF] dark:bg-slate-800/80 dark:text-blue-300 dark:ring-slate-700 dark:hover:bg-blue-600/25 dark:hover:text-white"
          >
            {hasMore ? `View All Services (${total})` : 'View All Services'}
            <FaArrowRight className="text-[10px]" />
          </Link>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col pl-5 pr-1">
        <FeaturedServices category={active} />
      </div>
    </div>
  );
}
