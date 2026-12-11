import { FaChevronRight } from 'react-icons/fa6';

export default function CategoryList({ categories, activeId, onSelect }) {
  return (
    <aside className="w-full">
      <ul role="listbox" aria-label="Service categories" className="space-y-1">
        {categories.map((cat) => {
          const isActive = cat.id === activeId;
          return (
            <li key={cat.id} role="option" aria-selected={isActive}>
              <button
                type="button"
                onMouseEnter={() => onSelect(cat.id)}
                onFocus={() => onSelect(cat.id)}
                onClick={() => onSelect(cat.id)}
                className={`group flex h-10 w-full items-center justify-between gap-2 rounded-lg px-3.5 text-left text-[14px] transition-all duration-150 ${
                  isActive
                    ? 'bg-[#EAF2FF] font-bold text-[#0c2e8a] dark:bg-blue-600/25 dark:text-white'
                    : 'font-medium text-slate-700 hover:bg-[#EAF2FF] hover:text-[#0c2e8a] dark:text-slate-300 dark:hover:bg-blue-600/20 dark:hover:text-white'
                }`}
              >
                <span className="truncate">{cat.label}</span>
                <FaChevronRight
                  className={`shrink-0 text-[10px] transition-all duration-200 ${
                    isActive
                      ? 'translate-x-0.5 text-[#0c2e8a] opacity-100 dark:text-accent-400'
                      : '-translate-x-1 text-slate-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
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
