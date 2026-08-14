import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown } from 'react-icons/fa6';
import { fadeUp, viewport } from './motion';
import { publicApi } from '../../api/services';
import { faqs as fallbackFaqs } from '../../data/homeData';

export default function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState(0);
  const { data } = useQuery({
    queryKey: ['faqs', 'home'],
    queryFn: () => publicApi.getFaqs({ section: 'home', limit: 20 }),
  });
  const faqs = data?.data?.length ? data.data : fallbackFaqs;

  if (!faqs.length) return null;

  return (
    <section className="section-padding bg-section">
      <div className="container-custom max-w-4xl">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="mb-12 text-center">
          <span className="eyebrow">FAQ</span>
          <h2 className="section-title mt-5">Frequently Asked Questions</h2>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={faq.id || faq.question} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-bold text-primary-900">{faq.question}</span>
                  <FaChevronDown className={`shrink-0 text-primary-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <div className="border-t border-slate-100 px-6 pb-5 pt-2 text-muted leading-relaxed">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
