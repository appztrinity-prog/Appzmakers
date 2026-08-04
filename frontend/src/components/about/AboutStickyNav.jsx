import { NavLink } from 'react-router-dom';
import { aboutNavTabs } from '../../data/aboutPageData';

export default function AboutStickyNav() {
  return (
    <nav
      aria-label="About page sections"
      className="sticky top-[92px] z-30 border-b border-[#ECECEC] bg-white/95 shadow-[0_4px_18px_rgba(15,31,68,0.05)] backdrop-blur"
    >
      <div className="mx-auto flex max-w-[1280px] gap-4 sm:gap-6 lg:gap-10 overflow-x-auto px-4 sm:px-8">
        {aboutNavTabs.map((tab) => (
          <NavLink
            key={tab.id}
            to={tab.href}
            className={({ isActive }) =>
              `relative whitespace-nowrap px-4 py-4 text-sm font-semibold transition-colors ${
                isActive ? 'text-[#0F4ED8]' : 'text-slate-500 hover:text-[#0F4ED8]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {tab.label}
                {isActive && (
                  <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t bg-[#0F4ED8]" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
