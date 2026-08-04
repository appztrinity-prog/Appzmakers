import { FaChevronRight } from 'react-icons/fa6';

export default function CategoryList({ categories, activeId, onSelect }) {
  return (
    <aside className="w-full bg-[#FAFAFA]">
      <ul role="listbox" aria-label="Service categories" className="py-2">
        {categories.map((cat) => {
          const isActive = cat.id === activeId;
          return (
            <li key={cat.id} role="option" aria-selected={isActive}>
              <button
                type="button"
                onMouseEnter={() => onSelect(cat.id)}
                onFocus={() => onSelect(cat.id)}
                onClick={() => onSelect(cat.id)}
                className={`flex h-11 w-full items-center justify-between gap-2 px-4 text-left text-[14px] transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#F3F3F3] font-semibold text-slate-900'
                    : 'font-medium text-slate-600 hover:bg-[#F3F3F3] hover:text-slate-900'
                }`}
              >
                <span className="truncate">{cat.label}</span>
                <FaChevronRight
                  className={`shrink-0 text-[9px] ${
                    isActive ? 'text-slate-500' : 'text-slate-300'
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
