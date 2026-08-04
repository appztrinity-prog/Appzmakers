import { useMemo, useState } from 'react';
import { megaMenuCategories } from '../../data/megaMenuData';
import CategoryList from './CategoryList';
import FeaturedServices from './FeaturedServices';
import BusinessSolutions from './BusinessSolutions';

export default function MegaMenu() {
  const categories = useMemo(() => megaMenuCategories, []);
  const [activeId, setActiveId] = useState(categories[0]?.id);
  const active = categories.find((c) => c.id === activeId) || categories[0];

  return (
    <div
      className="grid w-full grid-cols-[25%_45%_30%] bg-[#FFFFFF]"
      style={{ height: 'min(520px, calc(100vh - var(--navbar-height)))' }}
    >
      <div className="mega-scroll border-r border-[#ECECEC] bg-[#FAFAFA]">
        <CategoryList
          categories={categories}
          activeId={activeId}
          onSelect={setActiveId}
        />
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
