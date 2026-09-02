import { Link } from 'react-router-dom';
import DynamicIcon from '../ui/DynamicIcon';
import { FaChevronRight } from 'react-icons/fa6';

export default function ServiceSidebar({ items, activeId }) {
  return (
    <aside className="lg:sticky lg:top-28">
      <div className="rounded-[20px] border border-[#E8EEF8] bg-white p-3 shadow-lg shadow-primary-900/5">
        {items.map((item) => {
          const active = activeId === item.id || activeId === item.slug;
          const href = item.slug ? `/services/${item.slug}` : '/services';
          return (
            <Link
              key={item.id || item.slug}
              to={href}
              className={`group mb-2 flex w-full items-center gap-3 rounded-xl border-l-[3px] px-3 py-3 text-left transition-all ${
                active
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-transparent text-slate-600 hover:border-accent-400 hover:bg-slate-50'
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  active ? 'bg-primary-600 text-white' : 'bg-slate-100 text-primary-600'
                }`}
              >
                <DynamicIcon name={item.icon} className="text-sm" />
              </span>
              <span className="flex-1 text-sm font-semibold">{item.title}</span>
              <FaChevronRight
                className={`text-xs transition-transform ${
                  active ? 'translate-x-1 text-accent-500' : 'text-slate-400 group-hover:translate-x-0.5'
                }`}
              />
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
