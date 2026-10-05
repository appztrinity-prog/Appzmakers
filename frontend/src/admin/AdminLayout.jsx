import { useState, useEffect, useMemo } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { canAccessWebsiteSettings } from '../utils/adminRoles';
import {
  FaTachometerAlt, FaCogs, FaBox, FaFileAlt, FaUsers, FaCalendar, FaBlog, FaQuoteRight,
  FaUserTie, FaEnvelope, FaClipboardList, FaFileInvoice, FaNewspaper, FaQuestionCircle,
  FaCog, FaSignOutAlt, FaBars, FaTimes, FaMoon, FaSun, FaUserCheck, FaTrophy, FaUserShield, FaLightbulb,
} from 'react-icons/fa';
import { useTheme } from '../context/ThemeContext';

const LG_BREAKPOINT = 1024;

const menuSections = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', path: '/admin', icon: FaTachometerAlt }],
  },
  {
    title: 'Site',
    items: [
      { label: 'Website Settings', path: '/admin/settings', icon: FaCog, settingsOnly: true },
      { label: 'Managers', path: '/admin/managers', icon: FaUserShield, settingsOnly: true },
      { label: 'Legal Pages', path: '/admin/legal-pages', icon: FaFileAlt },
    ],
  },
  {
    title: 'Content',
    items: [
      { label: 'Services', path: '/admin/services', icon: FaCogs },
      { label: 'Products', path: '/admin/products', icon: FaBox },
      { label: 'Case Studies', path: '/admin/case-studies', icon: FaFileAlt },
      { label: 'Start Up', path: '/admin/startups', icon: FaLightbulb },
      { label: 'Teams', path: '/admin/team', icon: FaUsers },
      { label: 'Events', path: '/admin/events', icon: FaCalendar },
      { label: 'Blogs', path: '/admin/blogs', icon: FaBlog },
      { label: 'Testimonials', path: '/admin/testimonials', icon: FaQuoteRight },
      { label: 'Employee Testimonials', path: '/admin/employee-testimonials', icon: FaQuoteRight },
      { label: 'FAQs', path: '/admin/faqs', icon: FaQuestionCircle },
      { label: 'Founder', path: '/admin/directors', icon: FaUserTie },
      { label: 'Awards and Participants', path: '/admin/awards', icon: FaTrophy },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Career / Jobs', path: '/admin/jobs', icon: FaUserTie },
      { label: 'Job Applications', path: '/admin/job-applications', icon: FaClipboardList },
      { label: 'Enquiries', path: '/admin/enquiries', icon: FaEnvelope },
      { label: 'Quotation Requests', path: '/admin/quotation-requests', icon: FaFileInvoice },
      { label: 'Product Requests', path: '/admin/product-requests', icon: FaBox },
      { label: 'Consultants', path: '/admin/consultants', icon: FaUserCheck },
      { label: 'Consultations', path: '/admin/consultations', icon: FaCalendar },
      { label: 'Newsletter', path: '/admin/newsletter', icon: FaNewspaper },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < LG_BREAKPOINT,
  );

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < LG_BREAKPOINT;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const closeSidebar = () => {
    if (isMobile) setSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const displayName = user?.fullName || user?.name || 'Admin';
  const showWebsiteSettings = canAccessWebsiteSettings(user?.role);

  const visibleMenuSections = useMemo(
    () =>
      menuSections
        .map((section) => ({
          ...section,
          items: section.items.filter(
            (item) => !item.settingsOnly || showWebsiteSettings
          ),
        }))
        .filter((section) => section.items.length > 0),
    [showWebsiteSettings]
  );

  return (
    <div className={`admin-shell min-h-screen bg-gray-100 dark:bg-gray-900 flex${theme === 'dark' ? ' dark' : ''}`}>
      {isMobile && sidebarOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-gray-900 text-gray-300 flex flex-col transform transition-transform duration-300 ease-in-out ${
          sidebarOpen || !isMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <span className="font-bold text-white text-sm truncate">AppZ Admin</span>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg lg:hidden"
              aria-label="Close sidebar"
            >
              <FaTimes />
            </button>
          )}
        </div>

        <nav className="flex-1 p-2 overflow-y-auto overscroll-contain">
          {visibleMenuSections.map((section) => (
            <div key={section.title} className="mb-3">
              <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                {section.title}
              </p>
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/admin'}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm mb-0.5 transition-colors ${
                      isActive ? 'bg-primary-700 text-white' : 'hover:bg-gray-800 text-gray-300'
                    }`
                  }
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 w-full px-3 py-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <FaSignOutAlt className="shrink-0" /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white dark:bg-gray-800 shadow-sm h-14 sm:h-16 flex items-center justify-between gap-3 px-4 sm:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg lg:hidden"
              aria-label="Open menu"
            >
              <FaBars />
            </button>
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate lg:hidden">
              AppZ Admin
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-600 dark:text-amber-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-transparent dark:border-gray-600"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <FaSun /> : <FaMoon />}
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 min-w-0">
              <span className="truncate max-w-[140px] md:max-w-none">
                Welcome, <span className="font-semibold text-gray-800 dark:text-gray-100">{displayName}</span>
              </span>
              {user?.role && (
                <span className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded text-xs capitalize shrink-0">
                  {user.role}
                </span>
              )}
            </div>
            <div className="sm:hidden w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-700 dark:text-primary-300 text-xs font-bold uppercase">
              {displayName.charAt(0)}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto text-gray-800 dark:text-gray-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
