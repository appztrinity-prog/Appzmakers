import { NavLink } from 'react-router-dom';
import {
  FaCompass,
  FaBuilding,
  FaUserTie,
  FaGraduationCap,
  FaPeopleGroup,
  FaUserCheck,
  FaTrophy,
  FaHandshake,
} from 'react-icons/fa6';
import { aboutNavTabs } from '../../data/aboutPageData';

const navIcons = {
  FaCompass,
  FaBuilding,
  FaUserTie,
  FaGraduationCap,
  FaPeopleGroup,
  FaUserCheck,
  FaTrophy,
  FaHandshake,
};

export default function AboutStickyNav() {
  return (
    <nav
      aria-label="About page sections"
      className="sticky top-[92px] z-30 border-b border-slate-200/80 bg-white/90 shadow-[0_4px_20px_rgba(15,31,68,0.04)] backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1340px] items-center gap-1 sm:gap-2 overflow-x-auto px-4 sm:px-6 py-2 scrollbar-none">
        {aboutNavTabs.map((tab) => {
          const Icon = navIcons[tab.icon];
          return (
            <NavLink
              key={tab.id}
              to={tab.href}
              className={({ isActive }) =>
                `group relative flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-[#0c2e8a]/10 text-[#0c2e8a] shadow-sm font-bold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {Icon && (
                    <Icon
                      className={`text-sm transition-transform duration-200 group-hover:scale-110 ${
                        isActive ? 'text-[#0c2e8a]' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                  )}
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="absolute inset-x-3 -bottom-2 h-[2.5px] rounded-full bg-[#0c2e8a]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
