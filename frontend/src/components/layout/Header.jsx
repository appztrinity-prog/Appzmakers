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
  { label: 'Start Up', path: '/startup' },
  { label: 'Resources', path: '/blog', megaMenu: 'resources' },
  { label: 'Careers', path: '/careers' },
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
          <div className="mx-auto grid h-[92px] w-full max-w-[1320px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:gap-4 xl:px-6">
            {/* Brand */}
            <div className="flex shrink-0 items-center">
              <Logo imgClass="h-[72px] w-auto xl:h-[78px]" />
            </div>

            {/* Primary navigation — centered in the middle column */}
            <nav
              className="hidden h-[92px] min-w-0 items-center justify-center gap-x-3 lg:flex xl:gap-x-5 2xl:gap-x-6"
              aria-label="Primary"
            >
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
                        className={`group relative flex h-full select-none items-center gap-1 text-[14px] whitespace-nowrap transition-colors duration-200 xl:text-[15px] 2xl:text-[16px] ${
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
                    className={`group relative flex h-full items-center text-[14px] whitespace-nowrap transition-colors duration-200 xl:text-[15px] 2xl:text-[16px] ${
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

            {/* Actions — separated from nav with a divider */}
            <div className="flex shrink-0 items-center justify-end">
              <div className="hidden h-11 items-stretch gap-3 border-l border-slate-200/90 pl-4 lg:flex xl:gap-4 xl:pl-5">
                <Link
                  to="/contact"
                  onMouseEnter={scheduleCloseMega}
                  className={`inline-flex h-11 min-w-[124px] items-center justify-center rounded-xl border bg-white px-4 text-sm font-semibold whitespace-nowrap transition-all duration-200 xl:h-12 xl:min-w-[132px] xl:px-5 xl:text-[15px] ${
                    isActive(location.pathname, '/contact')
                      ? 'border-primary-400 text-primary-700 shadow-sm'
                      : 'border-slate-200 text-slate-700 hover:border-primary-300 hover:text-primary-700'
                  }`}
                >
                  Contact Us
                </Link>
                <Link
                  to="/project-enquiry"
                  onMouseEnter={scheduleCloseMega}
                  className="inline-flex h-11 min-w-[168px] items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-5 text-sm font-semibold whitespace-nowrap text-white shadow-[0_4px_14px_rgba(29,78,216,0.18)] transition-all duration-200 hover:bg-primary-700 hover:shadow-[0_6px_18px_rgba(29,78,216,0.24)] xl:h-12 xl:min-w-[188px] xl:px-6 xl:text-[15px]"
                >
                  Let&apos;s Work Together
                  <span aria-hidden className="text-base leading-none">→</span>
                </Link>
              </div>

              <button
                type="button"
                onClick={() => setOpen(!open)}
                className="ml-1 rounded-lg p-2.5 text-[#1E293B] hover:bg-slate-100 lg:hidden"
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
                <div className="mt-5 border-t border-slate-200 pt-5">
                  <p className="mb-3 px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    Get in touch
                  </p>
                  <div className="space-y-3 px-1">
                    <Link
                      to="/contact"
                      onClick={closeMobile}
                      className={`flex w-full items-center justify-center rounded-xl border bg-white px-5 py-3.5 text-[15px] font-semibold transition-colors ${
                        isActive(location.pathname, '/contact')
                          ? 'border-primary-400 text-primary-700'
                          : 'border-slate-200 text-slate-700 hover:border-primary-300 hover:text-primary-700'
                      }`}
                    >
                      Contact Us
                    </Link>
                    <Link
                      to="/project-enquiry"
                      onClick={closeMobile}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3.5 text-[15px] font-semibold text-white shadow-[0_4px_14px_rgba(29,78,216,0.2)]"
                    >
                      Let&apos;s Work Together
                      <span aria-hidden>→</span>
                    </Link>
                  </div>
                </div>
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
