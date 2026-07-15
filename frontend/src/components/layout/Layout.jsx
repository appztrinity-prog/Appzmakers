import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

export default function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isServiceDetails = /^\/services\/[^/]+$/.test(pathname);
  const flushTop = isHome || isServiceDetails;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className={`flex-1 ${flushTop ? 'pt-0' : 'pt-[92px]'}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
