import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa6';
import CategoryList from './CategoryList';
import FeaturedServices from './FeaturedServices';
import BusinessSolutions from './BusinessSolutions';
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
        <Link to="/services" className="text-sm font-semibold text-[#1D4ED8]">
          View All Services <FaArrowRight className="ml-1 inline text-[10px]" />
        </Link>
      </div>
    );
  }

  return (
    <div
      className="grid w-full grid-cols-[25%_45%_30%] bg-[#FFFFFF]"
      style={{ height: 'min(520px, calc(100vh - var(--navbar-height)))' }}
    >
      <div className="mega-scroll flex flex-col border-r border-[#ECECEC] bg-[#FAFAFA]">
        <CategoryList
          categories={categories}
          activeId={activeId}
          onSelect={setActiveId}
        />
        <div className="mt-auto border-t border-[#ECECEC] bg-[#FAFAFA] p-3">
          <Link
            to="/services"
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2.5 text-[13px] font-semibold text-[#1D4ED8] shadow-sm ring-1 ring-slate-200 transition-colors hover:bg-[#EFF6FF]"
          >
            {hasMore ? `View All Services (${total})` : 'View All Services'}
            <FaArrowRight className="text-[10px]" />
          </Link>
        </div>
      </div>

      <div className="mega-scroll border-r border-[#ECECEC] bg-white px-6 py-5">
        <FeaturedServices category={active} />
      </div>

      <div className="mega-scroll bg-white px-5 py-5">
        <BusinessSolutions category={active} />
      </div>
    </div>
  );
}
