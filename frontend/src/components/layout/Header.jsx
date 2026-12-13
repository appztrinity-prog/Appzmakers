import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaBars, FaXmark, FaChevronDown, FaArrowRight, FaMoon, FaSun,
} from 'react-icons/fa6';
import Logo from '../ui/Logo';
import MegaMenu from '../megaMenu/MegaMenu';
import ResourcesMegaMenu from '../megaMenu/ResourcesMegaMenu';
import { MegaMenuAccordion, MegaMenuMobileDrawer } from '../megaMenu/MegaMenuMobile';
import { ResourcesMegaMenuAccordion, ResourcesMegaMenuMobileDrawer } from '../megaMenu/ResourcesMegaMenuMobile';
import { useResourcesMegaMenu } from '../../hooks/useResourcesMegaMenu';
import { useTheme } from '../../context/ThemeContext';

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
    || pathname.startsWith('/asr')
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
  const { hasResources } = useResourcesMegaMenu();
  const { siteTheme, toggleSiteTheme } = useTheme();
  const isDark = siteTheme === 'dark';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isNavHovered, setIsNavHovered] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null);
  const [servicesAccordion, setServicesAccordion] = useState(false);
  const [resourcesAccordion, setResourcesAccordion] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [resourcesMobileDrawerOpen, setResourcesMobileDrawerOpen] = useState(false);
  const location = useLocation();
  const closeTimerRef = useRef(null);
  const scrollIdleTimerRef = useRef(null);
  const headerRef = useRef(null);
  const megaPanelRef = useRef(null);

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
    const onScroll = () => {
      const currentY = window.scrollY;
      const pastTop = currentY > 8;
      setScrolled(pastTop);

      if (scrollIdleTimerRef.current) {
        clearTimeout(scrollIdleTimerRef.current);
        scrollIdleTimerRef.current = null;
      }

      if (pastTop) {
        setIsScrolling(true);
        scrollIdleTimerRef.current = setTimeout(() => {
          setIsScrolling(false);
          scrollIdleTimerRef.current = null;
        }, 600);
      } else {
        setIsScrolling(false);
      }
    };

    setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollIdleTimerRef.current) {
        clearTimeout(scrollIdleTimerRef.current);
        scrollIdleTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    setIsScrolling(false);
    setActiveMegaMenu(null);
    setServicesAccordion(false);
    setResourcesAccordion(false);
    setMobileDrawerOpen(false);
    setResourcesMobileDrawerOpen(false);
    clearCloseTimer();
  }, [location.pathname, clearCloseTimer]);

  const isMegaOpen = activeMegaMenu !== null;

  /* Prevent background page scroll while mega is open, but keep the browser
     scrollbar visible so nav hover doesn't cause a layout jump/glitch. */
  useEffect(() => {
    if (!isMegaOpen) return undefined;
    if (typeof window === 'undefined') return undefined;
    if (!window.matchMedia('(min-width: 1024px)').matches) return undefined;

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
      document.removeEventListener('wheel', onWheel);
      document.removeEventListener('touchmove', onTouchMove);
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

  // Resources stays visible even when blogs/events APIs are empty or unreachable.
  const visibleNavLinks = navLinks;

  const handleMegaToggle = (type) => {
    clearCloseTimer();
    setActiveMegaMenu((prev) => (prev === type ? null : type));
  };

  const isGlass = scrolled && isScrolling && !isNavHovered && !isMegaOpen && !open;

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${isGlass
          ? 'bg-transparent'
          : isDark
            ? 'bg-[#08142b]'
            : 'bg-[#FAF9F6]'
          }`}
        onMouseLeave={() => {
          setIsNavHovered(false);
          scheduleCloseMega();
        }}
        onMouseEnter={() => {
          setIsNavHovered(true);
          clearCloseTimer();
        }}
      >
        {/* Navbar */}
        <div
          className={`relative z-20 border-b transition-all duration-300 ${isGlass
            ? isDark
              ? 'border-[#50d8af]/20 bg-[#08142b]/60 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.55)] backdrop-blur-xl backdrop-saturate-150'
              : 'border-white/50 bg-white/60 shadow-[0_10px_35px_-12px_rgba(12,46,138,0.16)] backdrop-blur-xl backdrop-saturate-150'
            : isDark
              ? 'border-slate-800/90 bg-[#08142b]/95 backdrop-blur-md'
              : 'border-[#E8E4DF] bg-[#FAF9F6]'
            }`}
        >
          {/* Subtle modern brand gradient hairline when scrolled */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#50d8af]/70 to-transparent transition-opacity duration-300 ${isGlass ? 'opacity-100' : 'opacity-0'
              }`}
          />

          <div className="mx-auto grid h-[92px] w-full max-w-[1360px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:gap-4 xl:px-6">
            {/* Brand */}
            <div className="flex shrink-0 items-center">
              <Logo
                variant={isDark ? 'light' : 'dark'}
                imgClass={isDark ? 'h-[58px] w-auto xl:h-[64px]' : 'h-[72px] w-auto xl:h-[78px]'}
                wrapperClass="rounded-xl bg-white/95 px-2.5 py-1.5 shadow-md shadow-black/20 ring-1 ring-white/30"
              />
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
                        className={`group relative flex h-full select-none items-center gap-1 text-[14px] whitespace-nowrap transition-colors duration-200 xl:text-[15px] 2xl:text-[16px] ${active
                          ? isDark
                            ? 'font-bold text-white'
                            : 'font-bold text-slate-900'
                          : isDark
                            ? 'font-medium text-slate-300 hover:text-white'
                            : 'font-medium text-slate-600 hover:text-slate-900'
                          }`}
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                      >
                        <span>{link.label}</span>
                        <FaChevronDown
                          className={`text-[9px] transition-transform duration-200 ${isOpen
                            ? isDark
                              ? 'rotate-180 text-white'
                              : 'rotate-180 text-slate-900'
                            : isDark
                              ? 'text-slate-400 group-hover:text-white'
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
                    className={`group relative flex h-full items-center text-[14px] whitespace-nowrap transition-colors duration-200 xl:text-[15px] 2xl:text-[16px] ${active
                      ? isDark
                        ? 'font-bold text-white'
                        : 'font-bold text-slate-900'
                      : isDark
                        ? 'font-medium text-slate-300 hover:text-white'
                        : 'font-medium text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Actions — separated from nav with a divider */}
            <div className="flex shrink-0 items-center justify-end gap-2">
              <div
                className={`hidden h-11 items-center gap-2.5 border-l pl-3.5 lg:flex xl:h-12 xl:gap-3 xl:pl-4 ${isDark ? 'border-slate-700/80' : 'border-slate-200/90'
                  }`}
              >
                <Link
                  to="/contact"
                  onMouseEnter={scheduleCloseMega}
                  className={`group relative inline-flex h-10 w-[164px] items-center justify-center overflow-hidden rounded-full px-4 text-[13.5px] font-bold tracking-wide whitespace-nowrap ring-1 ring-[#50d8af]/60 shadow-[0_6px_18px_-4px_rgba(80,216,175,0.42)] transition-all duration-300 hover:-translate-y-0.5 hover:ring-[#0c2e8a] hover:shadow-[0_12px_26px_-4px_rgba(12,46,138,0.48)] active:scale-[0.97] xl:h-11 xl:w-[178px] xl:text-[14px] dark:hover:ring-[#50d8af] ${
                    isActive(location.pathname, '/contact')
                      ? 'bg-[#3ec89e]'
                      : 'bg-[#50d8af]'
                  }`}
                >
                  {/* Modern left-to-right navy curtain fill on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-[#0c2e8a] to-[#1542b8] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                  <span className="relative z-10 !text-[#0c2e8a] transition-colors duration-300 group-hover:!text-white">
                    Contact Us
                  </span>
                </Link>
                <Link
                  to="/quotation"
                  onMouseEnter={scheduleCloseMega}
                  className="group relative inline-flex h-10 w-[164px] items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-[#0c2e8a] to-[#1542b8] px-4 text-[13.5px] font-bold tracking-wide whitespace-nowrap ring-1 ring-[#0c2e8a]/30 shadow-[0_6px_18px_-4px_rgba(12,46,138,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:ring-[#50d8af] hover:shadow-[0_12px_26px_-4px_rgba(80,216,175,0.5)] active:scale-[0.97] xl:h-11 xl:w-[178px] xl:text-[14px] dark:ring-[#50d8af]/35"
                >
                  {/* Modern left-to-right mint curtain fill on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-[#50d8af] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                  <span className="relative z-10 !text-white transition-colors duration-300 group-hover:!text-[#0c2e8a]">
                    Let&apos;s Work Together
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={toggleSiteTheme}
                  onMouseEnter={scheduleCloseMega}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  className={`inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all duration-200 hover:-translate-y-0.5 xl:h-11 xl:w-11 ${isDark
                    ? 'border-[#50d8af]/50 bg-[#0c2e8a] text-[#50d8af] shadow-[0_4px_14px_rgba(80,216,175,0.2)] hover:border-[#50d8af] hover:bg-[#50d8af] hover:text-[#0c2e8a]'
                    : 'border-[#0c2e8a]/25 bg-[#0c2e8a]/10 text-[#0c2e8a] shadow-sm hover:border-[#0c2e8a] hover:bg-[#0c2e8a] hover:text-[#50d8af]'
                    }`}
                >
                  {isDark ? <FaSun className="text-base" /> : <FaMoon className="text-base" />}
                </button>
              </div>

              {/* Mobile dark/light toggle + hamburger menu */}
              <button
                type="button"
                onClick={toggleSiteTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-all lg:hidden ${isDark
                  ? 'border-[#50d8af]/50 bg-[#0c2e8a] text-[#50d8af] hover:bg-[#50d8af] hover:text-[#0c2e8a]'
                  : 'border-[#0c2e8a]/25 bg-[#0c2e8a]/10 text-[#0c2e8a] hover:bg-[#0c2e8a] hover:text-[#50d8af]'
                  }`}
              >
                {isDark ? <FaSun className="text-base" /> : <FaMoon className="text-base" />}
              </button>

              <button
                type="button"
                onClick={() => setOpen(!open)}
                className={`rounded-lg p-2.5 lg:hidden ${isDark
                  ? 'text-slate-100 hover:bg-slate-800'
                  : 'text-[#1E293B] hover:bg-slate-100'
                  }`}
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
            className="mega-menu mega-menu-panel absolute left-1/2 top-full z-10 hidden w-[min(760px,calc(100vw-48px))] -translate-x-1/2 lg:block"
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
                            className={`flex w-full items-center justify-between px-4 py-3 text-base font-medium ${servicesAccordion ? 'text-primary-600' : 'text-[#1E293B]'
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
                            className={`flex w-full items-center justify-between px-4 py-3 text-base font-medium ${resourcesAccordion ? 'text-primary-600' : 'text-[#1E293B]'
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
                      className={`block px-4 py-3 text-base font-medium transition-colors ${active ? 'text-primary-600' : 'text-[#1E293B] hover:text-primary-600'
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
                      className={`flex h-12 w-full items-center justify-center rounded-full px-5 text-[15px] font-bold tracking-wide !text-[#0c2e8a] ring-1 ring-[#50d8af]/60 shadow-[0_6px_18px_-4px_rgba(80,216,175,0.42)] transition-all ${
                        isActive(location.pathname, '/contact')
                          ? 'bg-[#3ec89e]'
                          : 'bg-[#50d8af] hover:brightness-105'
                      }`}
                    >
                      Contact Us
                    </Link>
                    <Link
                      to="/quotation"
                      onClick={closeMobile}
                      className="flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#0c2e8a] to-[#1542b8] px-5 text-[15px] font-bold tracking-wide text-white shadow-[0_6px_18px_-4px_rgba(12,46,138,0.4)] transition-all hover:brightness-110"
                    >
                      Let&apos;s Work Together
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
