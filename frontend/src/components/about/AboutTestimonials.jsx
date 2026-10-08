import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaStar, FaChevronLeft, FaChevronRight, FaQuoteLeft } from 'react-icons/fa6';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import TestimonialQuote from '../ui/TestimonialQuote';

export default function AboutTestimonials({ testimonials = [] }) {
  const [index, setIndex] = useState(0);
  if (!testimonials.length) return null;

  const item = testimonials[index % testimonials.length];
  const prev = () => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setIndex((i) => (i + 1) % testimonials.length);
  const photo = resolveMediaUrl(item.photo || item.avatar || item.clientPhoto);
  const review = item.review || item.text || item.testimonial || '';
  const name = item.name || item.clientName || 'Client';
  const roleLine = [item.position || item.role || item.designation, item.company || item.companyName]
    .filter(Boolean)
    .join(' · ');

  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">
            Testimonials
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">
            What clients say about us
          </h2>
        </div>

        <div className="mx-auto max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.article
              key={item.id || index}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="rounded-[28px] border border-slate-100 bg-[#F8FAFC] p-8 shadow-lg sm:p-10"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <FaQuoteLeft className="text-2xl text-[#0F4ED8]/70" />
                <div className="flex gap-1 text-[#F59E0B]">
                  {Array.from({ length: Math.min(5, item.rating || 5) }).map((_, i) => (
                    <FaStar key={i} className="text-sm" />
                  ))}
                </div>
              </div>

              <TestimonialQuote
                text={review}
                className="text-base sm:text-lg"
                clampClass="line-clamp-6"
                previewChars={280}
              />

              <div className="mt-8 flex items-center gap-4 border-t border-slate-200/80 pt-6">
                {photo ? (
                  <img
                    src={photo}
                    alt={name}
                    loading="lazy"
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-white"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-lg font-bold text-primary-700">
                    {name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-[#0A1F44]">{name}</p>
                  {roleLine ? <p className="truncate text-sm text-slate-500">{roleLine}</p> : null}
                </div>
              </div>
            </motion.article>
          </AnimatePresence>

          {testimonials.length > 1 ? (
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={prev}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-[#0F4ED8] hover:text-[#0F4ED8]"
              >
                <FaChevronLeft />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={next}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-[#0F4ED8] hover:text-[#0F4ED8]"
              >
                <FaChevronRight />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
