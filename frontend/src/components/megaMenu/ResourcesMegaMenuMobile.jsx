import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown, FaXmark } from 'react-icons/fa6';
import DynamicIcon from '../ui/DynamicIcon';
import { useResourcesMegaMenu } from '../../hooks/useResourcesMegaMenu';

export function ResourcesMegaMenuAccordion({ onClose }) {
  const { categories, quickLinks, isLoading } = useResourcesMegaMenu();
  const [expanded, setExpanded] = useState(categories[0]?.id);

  useEffect(() => {
    if (!categories.length) return;
    if (!categories.some((c) => c.id === expanded)) {
      setExpanded(categories[0].id);
    }
  }, [categories, expanded]);

  if (isLoading && !categories.length) {
    return <p className="px-4 py-3 text-sm text-slate-500">Loading resources…</p>;
  }

  if (!categories.length) return null;

  return (
    <div className="space-y-2">
      {categories.map((cat) => {
        const isOpen = expanded === cat.id;
        return (
          <div key={cat.id} className="overflow-hidden rounded-xl border border-slate-100">
            <button
              type="button"
              onClick={() => setExpanded(isOpen ? null : cat.id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left font-semibold ${
                isOpen ? 'bg-primary-50 text-primary-700' : 'bg-white text-slate-700'
              }`}
            >
              <DynamicIcon name={cat.icon} className="text-primary-600" />
              <span className="flex-1">{cat.label}</span>
              <FaChevronDown className={`text-xs transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="overflow-hidden border-t border-slate-100 bg-canvas"
                >
                  {cat.items.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className="block border-b border-slate-100 px-4 py-2.5 last:border-0 hover:bg-white"
                    >
                      <div className="text-sm font-semibold text-primary-900">{item.title}</div>
                      <p className="text-xs text-muted">{item.desc}</p>
                    </Link>
                  ))}
                  <Link to={cat.ctaPath} onClick={onClose} className="block px-4 py-3 text-sm font-bold text-primary-700 hover:bg-primary-50">
                    {cat.ctaLabel}
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-3 pt-3">
        {quickLinks.map((l) => (
          <Link key={l.label} to={l.path} onClick={onClose} className="text-sm font-semibold text-primary-600">
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Mobile side drawer — white panel only, no page dim / backdrop */
export function ResourcesMegaMenuMobileDrawer({ open, onClose }) {
  const { categories, quickLinks, isLoading } = useResourcesMegaMenu();
  const [expanded, setExpanded] = useState(categories[0]?.id);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!categories.length) return;
    if (!categories.some((c) => c.id === expanded)) {
      setExpanded(categories[0].id);
    }
  }, [categories, expanded]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col bg-white shadow-[0_12px_32px_rgba(15,23,42,0.08)]"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-lg font-extrabold text-primary-900">Resources</h2>
            <button type="button" onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100" aria-label="Close">
              <FaXmark size={22} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {isLoading && !categories.length && (
              <p className="px-2 py-4 text-sm text-slate-500">Loading resources…</p>
            )}
            {categories.map((cat) => {
              const isOpen = expanded === cat.id;
              return (
                <div key={cat.id} className="mb-2 overflow-hidden rounded-xl border border-slate-100">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : cat.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3.5 text-left font-semibold ${
                      isOpen ? 'bg-primary-50 text-primary-700' : 'bg-white text-slate-700'
                    }`}
                  >
                    <DynamicIcon name={cat.icon} className="text-primary-600" />
                    <span className="flex-1">{cat.label}</span>
                    <FaChevronDown className={`text-xs transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden border-t border-slate-100 bg-canvas"
                      >
                        {cat.items.map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={onClose}
                            className="block border-b border-slate-50 px-4 py-3 last:border-0 hover:bg-white"
                          >
                            <div className="text-sm font-semibold text-primary-900">{item.title}</div>
                            <p className="mt-0.5 text-xs text-muted">{item.desc}</p>
                          </Link>
                        ))}
                        <Link
                          to={cat.ctaPath}
                          onClick={onClose}
                          className="block border-t border-slate-100 px-4 py-3 text-sm font-bold text-primary-700 hover:bg-primary-50"
                        >
                          {cat.ctaLabel}
                        </Link>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {quickLinks.length > 0 && (
              <div className="mt-6 grid grid-cols-2 gap-2">
                {quickLinks.map((l) => (
                  <Link
                    key={l.label}
                    to={l.path}
                    onClick={onClose}
                    className="rounded-xl bg-primary-50 px-3 py-2.5 text-center text-xs font-bold text-primary-700"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
