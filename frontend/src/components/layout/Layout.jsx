import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ScrollToTopButton from '../ui/ScrollToTopButton';
import { useTheme } from '../../context/ThemeContext';

export default function Layout() {
  const { pathname } = useLocation();
  const { siteTheme } = useTheme();
  const isHome = pathname === '/';
  const isServiceDetails = /^\/services\/[^/]+$/.test(pathname);
  const flushTop = isHome || isServiceDetails;

  return (
    <div
      className={`public-shell min-h-screen flex flex-col transition-colors duration-300 ${
        siteTheme === 'dark' ? 'dark bg-[#071124] text-slate-100' : 'bg-white text-[#0c2e8a]'
      }`}
    >
      <Header />
      <main className={`flex-1 ${flushTop ? 'pt-0' : 'pt-[92px]'}`}>
        <Outlet />
      </main>
      <Footer />
      <ScrollToTopButton />
    </div>
  );
}
