import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronDown } from 'react-icons/fa6';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../../api/services';
import { fadeUp, viewport } from './motion';

export default function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  const { data: response, isLoading } = useQuery({
    queryKey: ['featured-faqs'],
    queryFn: () => publicApi.getFeaturedFaqs(),
  });

  const faqs = response?.data || [];

  return (
    <section className="section-padding bg-section">
      <div className="container-custom max-w-4xl">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="mb-12 text-center">
          <span className="eyebrow">FAQ</span>
          <h2 className="section-title mt-5">Frequently Asked Questions</h2>
          <p className="mt-4 text-muted">Find quick answers to the questions our clients ask most.</p>
        </motion.div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/50" />
            ))}
          </div>
        ) : (
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div key={faq.id} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer"
                  >
                    <span className={`font-bold transition-colors ${isOpen ? 'text-primary-600' : 'text-primary-900 hover:text-primary-600'}`}>
                      {faq.question}
                    </span>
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
                        <div className="border-t border-slate-100 px-6 pb-5 pt-4 text-muted leading-relaxed whitespace-pre-wrap">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        )}

        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="mt-10 text-center">
          <Link to="/faq" className="btn-primary inline-flex items-center gap-2 px-8 py-3 rounded-full hover:-translate-y-1 transition-transform">
            View All FAQs <span aria-hidden="true">&rarr;</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
