import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowRight, FaChevronDown, FaXmark } from 'react-icons/fa6';
import DynamicIcon from '../ui/DynamicIcon';
import { megaMenuQuickLinks } from '../../data/megaMenuData';
import { useServicesMegaMenu } from '../../hooks/useServicesMegaMenu';

function CategoryPreview({ cat, onClose }) {
  const catalogHref = cat.catalogPath || '/services';
  const services = cat.serviceLinks || [];

  return (
    <div className="space-y-1 px-2 pb-3 pt-1">
      {services.length === 0 ? (
        <p className="px-2 py-2 text-[13px] text-slate-500">No services in this category yet.</p>
      ) : (
        services.map((s) => (
          <Link
            key={s.slug || s.title}
            to={s.href || `/services/${s.slug}`}
            onClick={onClose}
            className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-primary-50"
          >
            <span className="text-sm font-semibold text-slate-800">{s.title}</span>
            <FaArrowRight className="text-[10px] text-slate-400" />
          </Link>
        ))
      )}

      <Link
        to={catalogHref}
        onClick={onClose}
        className="mt-1 flex items-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-primary-600 hover:text-primary-800"
      >
        View {cat.label}
        <FaArrowRight className="text-[10px]" />
      </Link>
    </div>
  );
}

/** Tablet accordion — expandable categories */
export function MegaMenuAccordion({ onClose }) {
  const { categories, hasMore, total } = useServicesMegaMenu();
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="space-y-2">
      {categories.map((cat) => {
        const isOpen = expanded === cat.id;
        return (
          <div key={cat.id} className="overflow-hidden rounded-xl border border-slate-100">
            <button
              type="button"
              onClick={() => setExpanded(isOpen ? null : cat.id)}
              className="flex w-full items-center gap-3 bg-white px-4 py-3 text-left font-semibold text-slate-700"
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
                  <CategoryPreview cat={cat} onClose={onClose} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      <Link
        to="/services"
        onClick={onClose}
        className="mt-2 flex items-center justify-center gap-1.5 rounded-xl bg-primary-50 px-4 py-3 text-sm font-bold text-primary-700"
      >
        {hasMore ? `View All Services (${total})` : 'View All Services'}
        <FaArrowRight className="text-[10px]" />
      </Link>

      <div className="flex flex-wrap gap-3 pt-3">
        {megaMenuQuickLinks.slice(0, 4).map((l) => (
          <Link key={l.label} to={l.path} onClick={onClose} className="text-sm font-semibold text-primary-600">
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Mobile side drawer */
export function MegaMenuMobileDrawer({ open, onClose }) {
  const { categories, hasMore, total } = useServicesMegaMenu();
  const [expanded, setExpanded] = useState(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (open && categories[0]?.id) setExpanded(categories[0].id);
  }, [open, categories]);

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
            <h2 className="text-lg font-extrabold text-primary-900">Our Services</h2>
            <button type="button" onClick={onClose} className="rounded-xl p-2 hover:bg-slate-100" aria-label="Close">
              <FaXmark size={22} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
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
                        <CategoryPreview cat={cat} onClose={onClose} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            <Link
              to="/services"
              onClick={onClose}
              className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white"
            >
              {hasMore ? `View All Services (${total})` : 'View All Services'}
              <FaArrowRight className="text-[10px]" />
            </Link>

            <div className="mt-6 grid grid-cols-2 gap-2">
              {megaMenuQuickLinks.map((l) => (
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
          </div>

          <div className="border-t border-slate-100 p-4">
            <Link to="/consultation" onClick={onClose} className="btn-primary w-full">
              Book Consultation
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
