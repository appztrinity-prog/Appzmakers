import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown } from 'react-icons/fa6';

export default function FAQ({ items }) {
  const [open, setOpen] = useState(0);
  if (!items?.length) return null;

  return (
    <section className="section-padding bg-section" id="faq">
      <div className="container-custom max-w-4xl">
        <h2 className="section-title text-center">Frequently Asked Questions</h2>
        <div className="mt-10 space-y-3">
          {items.map((faq, i) => {
            const isOpen = i === open;
            return (
              <div key={faq.id || faq.question} className="overflow-hidden rounded-2xl border border-[#E8EEF8] bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-3 px-6 py-5 text-left"
                >
                  <span className="font-bold text-primary-900">{faq.question}</span>
                  <FaChevronDown className={`text-xs text-primary-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <p className="border-t border-slate-100 px-6 pb-5 pt-2 text-sm leading-relaxed text-muted">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
