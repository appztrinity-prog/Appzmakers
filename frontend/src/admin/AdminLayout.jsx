import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FaTachometerAlt, FaHome, FaInfoCircle, FaCogs, FaBox, FaBriefcase,
  FaFileAlt, FaUser, FaUsers, FaCalendar, FaBlog, FaQuoteRight, FaQuestion,
  FaUserTie, FaEnvelope, FaClipboardList, FaFileInvoice, FaNewspaper,
  FaImages, FaSearch, FaCog, FaSignOutAlt, FaBars, FaTimes, FaMoon, FaSun,
  FaUserShield,
} from 'react-icons/fa';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const menuItems = [
  { label: 'Dashboard', path: '/admin', icon: FaTachometerAlt },
  { label: 'Website Settings', path: '/admin/settings', icon: FaCog },
  { label: 'Home / Hero', path: '/admin/hero', icon: FaHome },
  { label: 'About', path: '/admin/about', icon: FaInfoCircle },
  { label: 'Company Stats', path: '/admin/company-stats', icon: FaCogs },
  { label: 'Board of Directors', path: '/admin/board-of-directors', icon: FaUserTie },
  { label: 'About Partners', path: '/admin/about-partners', icon: FaUsers },
  { label: 'About Awards', path: '/admin/about-awards', icon: FaQuoteRight },
  { label: 'About Gallery', path: '/admin/about-gallery', icon: FaImages },
  { label: 'Office Locations', path: '/admin/office-locations', icon: FaHome },
  { label: 'Services', path: '/admin/services', icon: FaCogs },
  { label: 'Products', path: '/admin/products', icon: FaBox },
  { label: 'Portfolio', path: '/admin/portfolio', icon: FaBriefcase },
  { label: 'Case Studies', path: '/admin/case-studies', icon: FaFileAlt },
  { label: 'Founder', path: '/admin/founder', icon: FaUser },
  { label: 'Team', path: '/admin/team', icon: FaUsers },
  { label: 'Events', path: '/admin/events', icon: FaCalendar },
  { label: 'Blogs', path: '/admin/blogs', icon: FaBlog },
  { label: 'Testimonials', path: '/admin/testimonials', icon: FaQuoteRight },
  { label: 'FAQ', path: '/admin/faqs', icon: FaQuestion },
  { label: 'Career / Jobs', path: '/admin/jobs', icon: FaUserTie },
  { label: 'Job Applications', path: '/admin/job-applications', icon: FaClipboardList },
  { label: 'Project Enquiries', path: '/admin/project-enquiries', icon: FaEnvelope },
  { label: 'Quotation Requests', path: '/admin/quotation-requests', icon: FaFileInvoice },
  { label: 'Consultations', path: '/admin/consultations', icon: FaCalendar },
  { label: 'Newsletter', path: '/admin/newsletter', icon: FaNewspaper },
  { label: 'Media Library', path: '/admin/media', icon: FaImages },
  { label: 'SEO Settings', path: '/admin/seo', icon: FaSearch },
  { label: 'Users', path: '/admin/users', icon: FaUsers },
  { label: 'Roles', path: '/admin/roles', icon: FaUserShield },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex">
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'} bg-gray-900 text-gray-300 transition-all duration-300 fixed h-full z-40 lg:relative lg:w-64`}>
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <span className="font-bold text-white text-sm">AppZ Admin</span>
          </div>
        </div>
        <nav className="p-2 overflow-y-auto h-[calc(100vh-140px)]">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-0.5 transition-colors ${
                  isActive ? 'bg-primary-700 text-white' : 'hover:bg-gray-800'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 w-full px-3 py-2">
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white dark:bg-gray-800 shadow-sm h-16 flex items-center justify-between px-6 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-gray-600 dark:text-gray-300">
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="p-2 rounded-lg text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700" title="Toggle theme">
              {theme === 'dark' ? <FaSun /> : <FaMoon />}
            </button>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Welcome, <span className="font-semibold text-gray-800 dark:text-gray-100">{user?.name}</span>
              <span className="ml-2 px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-xs">{user?.role}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-auto text-gray-800 dark:text-gray-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
