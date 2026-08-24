import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaBars, FaXmark, FaChevronDown, FaArrowRight,
} from 'react-icons/fa6';
import Logo from '../ui/Logo';
import MegaMenu from '../megaMenu/MegaMenu';
import ResourcesMegaMenu from '../megaMenu/ResourcesMegaMenu';
import { MegaMenuAccordion, MegaMenuMobileDrawer } from '../megaMenu/MegaMenuMobile';
import { ResourcesMegaMenuAccordion, ResourcesMegaMenuMobileDrawer } from '../megaMenu/ResourcesMegaMenuMobile';
import { useResourcesMegaMenu } from '../../hooks/useResourcesMegaMenu';

const HOVER_CLOSE_DELAY_MS = 180;

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Services', path: '/services', megaMenu: 'services' },
  { label: 'Products', path: '/products' },
  { label: 'Case Studies', path: '/case-studies' },
  { label: 'Resources', path: '/blog', megaMenu: 'resources' },
  { label: 'Careers', path: '/careers' },
  { label: 'Contact', path: '/contact' },
];

function isActive(pathname, path) {
  if (path === '/') return pathname === '/';
  return pathname === path || pathname.startsWith(`${path}/`);
}

function isResourcesRoute(pathname) {
  return (
    pathname === '/resources'
    || pathname.startsWith('/resources/')
    || pathname.startsWith('/blog')
    || pathname.startsWith('/events')
  );
}

function isNavItemActive(link, pathname, activeMegaMenu) {
  if (activeMegaMenu) {
    return link.megaMenu === activeMegaMenu;
  }
  if (link.megaMenu === 'services') return false;
  if (link.megaMenu === 'resources') return isResourcesRoute(pathname);
  return isActive(pathname, link.path);
}

export default function Header() {
  const { hasResources, isLoading: resourcesLoading } = useResourcesMegaMenu();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);
  const [servicesAccordion, setServicesAccordion] = useState(false);
  const [resourcesAccordion, setResourcesAccordion] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [resourcesMobileDrawerOpen, setResourcesMobileDrawerOpen] = useState(false);
  const location = useLocation();
  const closeTimerRef = useRef(null);
  const headerRef = useRef(null);
  const megaPanelRef = useRef(null);
  const lockedScrollYRef = useRef(0);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMega = useCallback(() => {
    clearCloseTimer();
    setActiveMegaMenu(null);
  }, [clearCloseTimer]);

  const openMega = useCallback((type) => {
    clearCloseTimer();
    setActiveMegaMenu(type);
  }, [clearCloseTimer]);

  const scheduleCloseMega = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveMegaMenu(null);
      closeTimerRef.current = null;
    }, HOVER_CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setActiveMegaMenu(null);
    setServicesAccordion(false);
    setResourcesAccordion(false);
    setMobileDrawerOpen(false);
    setResourcesMobileDrawerOpen(false);
    clearCloseTimer();
  }, [location.pathname, clearCloseTimer]);

  const isMegaOpen = activeMegaMenu !== null;

  /* Lock page scroll while desktop mega is open (no backdrop / modal) */
  useEffect(() => {
    if (!isMegaOpen) return undefined;
    if (typeof window === 'undefined') return undefined;
    if (!window.matchMedia('(min-width: 1024px)').matches) return undefined;

    lockedScrollYRef.current = window.scrollY;
    document.body.classList.add('mega-menu-open');
    document.body.style.top = `-${lockedScrollYRef.current}px`;

    const findScrollable = (start) => {
      const panel = megaPanelRef.current;
      let el = start instanceof Element ? start : null;
      while (el && panel?.contains(el)) {
        if (el instanceof HTMLElement) {
          const { overflowY } = window.getComputedStyle(el);
          if (
            (overflowY === 'auto' || overflowY === 'scroll')
            && el.scrollHeight > el.clientHeight + 1
          ) {
            return el;
          }
        }
        el = el.parentElement;
      }
      return panel instanceof HTMLElement ? panel : null;
    };

    const onWheel = (event) => {
      const panel = megaPanelRef.current;
      if (!(panel instanceof HTMLElement) || !panel.contains(event.target)) {
        event.preventDefault();
        return;
      }

      const scrollable = findScrollable(event.target);
      if (!scrollable) {
        event.preventDefault();
        return;
      }

      const delta = event.deltaY;
      const atTop = delta < 0 && scrollable.scrollTop <= 0;
      const atBottom = delta > 0
        && scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1;
      if (atTop || atBottom) {
        event.preventDefault();
      }
    };

    const onTouchMove = (event) => {
      const panel = megaPanelRef.current;
      if (!(panel instanceof HTMLElement) || !panel.contains(event.target)) {
        event.preventDefault();
      }
    };

    document.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('touchmove', onTouchMove, { passive: false });

    return () => {
      document.body.classList.remove('mega-menu-open');
      document.body.style.top = '';
      document.removeEventListener('wheel', onWheel);
      document.removeEventListener('touchmove', onTouchMove);
      window.scrollTo(0, lockedScrollYRef.current);
    };
  }, [isMegaOpen]);

  /* Close on Escape */
  useEffect(() => {
    if (!activeMegaMenu) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeMega();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeMegaMenu, closeMega]);

  /* Click outside → close (no fullscreen overlay / backdrop) */
  useEffect(() => {
    if (!activeMegaMenu) return undefined;

    const onPointerDown = (event) => {
      const root = headerRef.current;
      if (root && !root.contains(event.target)) {
        closeMega();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [activeMegaMenu, closeMega]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  const closeMobile = () => {
    setOpen(false);
    setServicesAccordion(false);
    setResourcesAccordion(false);
    setMobileDrawerOpen(false);
    setResourcesMobileDrawerOpen(false);
  };

  const visibleNavLinks = navLinks.filter((link) => {
    if (link.megaMenu === 'resources') return hasResources || resourcesLoading;
    return true;
  });

  const handleMegaToggle = (type) => {
    clearCloseTimer();
    setActiveMegaMenu((prev) => (prev === type ? null : type));
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-50 bg-[#FAF9F6] transition-shadow duration-300 ${
          scrolled ? 'shadow-[0_2px_12px_rgba(0,0,0,0.05)]' : ''
        }`}
        onMouseLeave={scheduleCloseMega}
        onMouseEnter={clearCloseTimer}
      >
        {/* Navbar — cream bar only; no dim layer when mega opens */}
        <div className="relative z-20 border-b border-[#E8E4DF] bg-[#FAF9F6]">
          <div className="mx-auto flex h-[92px] w-full max-w-[1280px] items-center justify-between gap-4 px-4 xl:px-8">
            <div className="shrink-0 -ml-2 xl:-ml-6">
              <Logo imgClass="h-[78px] w-auto" />
            </div>

            <nav className="hidden h-[92px] items-center gap-5 xl:gap-[32px] lg:flex" aria-label="Primary">
              {visibleNavLinks.map((link) => {
                const active = isNavItemActive(link, location.pathname, activeMegaMenu);
                const isOpen = activeMegaMenu === link.megaMenu;

                if (link.megaMenu) {
                  return (
                    <div
                      key={link.path}
                      className="relative flex h-full items-center"
                      onMouseEnter={() => openMega(link.megaMenu)}
                    >
                      <button
                        type="button"
                        onClick={() => handleMegaToggle(link.megaMenu)}
                        className={`group relative flex h-full select-none items-center gap-1 text-[16px] whitespace-nowrap transition-colors duration-200 ${
                          active
                            ? 'font-bold text-slate-900'
                            : 'font-medium text-slate-600 hover:text-slate-900'
                        }`}
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                      >
                        <span>{link.label}</span>
                        <FaChevronDown
                          className={`text-[9px] transition-transform duration-200 ${
                            isOpen
                              ? 'rotate-180 text-slate-900'
                              : 'text-slate-400 group-hover:text-slate-900'
                          }`}
                        />
                      </button>
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onMouseEnter={scheduleCloseMega}
                    className={`group relative flex h-full items-center text-[16px] whitespace-nowrap transition-colors duration-200 ${
                      active
                        ? 'font-bold text-slate-900'
                        : 'font-medium text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-4 xl:gap-[24px] shrink-0">
              <Link
                to="/project-enquiry"
                onMouseEnter={scheduleCloseMega}
                className="hidden items-center gap-1.5 rounded-[12px] bg-primary-600 px-[24px] xl:px-[28px] py-[14px] xl:py-[16px] text-[14px] xl:text-[15px] font-semibold text-white whitespace-nowrap shadow-[0_4px_12px_rgba(29,78,216,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-700 hover:shadow-[0_6px_16px_rgba(29,78,216,0.22)] lg:inline-flex"
              >
                Let&apos;s Work Together →
              </Link>

              <button
                type="button"
                onClick={() => setOpen(!open)}
                className="rounded-lg p-2 text-[#1E293B] hover:bg-slate-50 lg:hidden"
                aria-label="Toggle menu"
                aria-expanded={open}
              >
                {open ? <FaXmark size={20} /> : <FaBars size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/*
          Desktop mega menu — absolute dropdown only (no dark backdrop).
          Page scroll is locked while open; only this panel scrolls.
        */}
        {activeMegaMenu && (
          <div
            ref={megaPanelRef}
            className="mega-menu mega-menu-panel absolute left-1/2 top-full z-10 hidden w-[min(1140px,calc(100vw-48px))] -translate-x-1/2 lg:block"
            onMouseEnter={clearCloseTimer}
            onMouseLeave={scheduleCloseMega}
            role="region"
            aria-label={activeMegaMenu === 'services' ? 'Services menu' : 'Resources menu'}
          >
            {activeMegaMenu === 'services' && <MegaMenu />}
            {activeMegaMenu === 'resources' && hasResources && <ResourcesMegaMenu />}
          </div>
        )}

        {/* Mobile accordion — cream bar only */}
        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-b border-[#E8E4DF] bg-[#FAF9F6] lg:hidden"
            >
              <div className="mx-auto max-w-[1280px] space-y-1 p-4">
                {visibleNavLinks.map((link) => {
                  const active = location.pathname === link.path;

                  if (link.megaMenu === 'services') {
                    return (
                      <div key={link.path}>
                        <button
                          type="button"
                          onClick={() => setMobileDrawerOpen(true)}
                          className="flex w-full items-center justify-between px-4 py-3 text-base font-medium text-[#1E293B] md:hidden"
                        >
                          {link.label}
                          <FaArrowRight className="text-xs opacity-40" />
                        </button>
                        <div className="hidden md:block">
                          <button
                            type="button"
                            onClick={() => {
                              setServicesAccordion((prev) => !prev);
                              setResourcesAccordion(false);
                            }}
                            className={`flex w-full items-center justify-between px-4 py-3 text-base font-medium ${
                              servicesAccordion ? 'text-primary-600' : 'text-[#1E293B]'
                            }`}
                          >
                            {link.label}
                            <FaChevronDown className={`text-xs transition-transform ${servicesAccordion ? 'rotate-180 text-primary-600' : ''}`} />
                          </button>
                          {servicesAccordion && (
                            <div className="px-2 pb-2">
                              <MegaMenuAccordion onClose={closeMobile} />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  if (link.megaMenu === 'resources') {
                    return (
                      <div key={link.path}>
                        <button
                          type="button"
                          onClick={() => setResourcesMobileDrawerOpen(true)}
                          className="flex w-full items-center justify-between px-4 py-3 text-base font-medium text-[#1E293B] md:hidden"
                        >
                          {link.label}
                          <FaArrowRight className="text-xs opacity-40" />
                        </button>
                        <div className="hidden md:block">
                          <button
                            type="button"
                            onClick={() => {
                              setResourcesAccordion((prev) => !prev);
                              setServicesAccordion(false);
                            }}
                            className={`flex w-full items-center justify-between px-4 py-3 text-base font-medium ${
                              resourcesAccordion ? 'text-primary-600' : 'text-[#1E293B]'
                            }`}
                          >
                            {link.label}
                            <FaChevronDown className={`text-xs transition-transform ${resourcesAccordion ? 'rotate-180 text-primary-600' : ''}`} />
                          </button>
                          {resourcesAccordion && (
                            <div className="px-2 pb-2">
                              <ResourcesMegaMenuAccordion onClose={closeMobile} />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={closeMobile}
                      className={`block px-4 py-3 text-base font-medium transition-colors ${
                        active ? 'text-primary-600' : 'text-[#1E293B] hover:text-primary-600'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <Link
                  to="/project-enquiry"
                  onClick={closeMobile}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-[12px] bg-primary-600 px-5 py-3.5 text-[15px] font-semibold text-white"
                >
                  Let&apos;s Work Together →
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <MegaMenuMobileDrawer open={mobileDrawerOpen} onClose={closeMobile} />
      <ResourcesMegaMenuMobileDrawer open={resourcesMobileDrawerOpen && hasResources} onClose={closeMobile} />
    </>
  );
}
