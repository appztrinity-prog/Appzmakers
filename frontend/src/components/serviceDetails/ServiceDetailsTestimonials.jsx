import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaStar, FaQuoteLeft } from 'react-icons/fa';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function ServiceDetailsTestimonials({ testimonials }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!testimonials?.length || testimonials.length < 2) return undefined;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(id);
  }, [testimonials]);

  if (!testimonials?.length) return null;

  const item = testimonials[active];
  const name = item.name || item.clientName || 'Client';
  const review = item.review || item.text || item.testimonial || '';
  const role = item.role || item.position || item.designation || '';
  const company = item.company || item.companyName || '';
  const photo = resolveMediaUrl(item.photo || item.avatar || item.clientPhoto);

  return (
    <section className="bg-white py-20 md:py-24">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary-600">
            Trust
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0A1F44] md:text-4xl">
            Client Success Stories
          </h2>
        </div>

        <div className="relative mx-auto max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="rounded-[1.5rem] border border-[#E8EEF8] bg-slate-50 p-8 text-center shadow-sm md:p-12"
            >
              <FaQuoteLeft className="mx-auto text-2xl text-primary-200" />
              <div className="mt-4 flex justify-center gap-1 text-amber-400">
                {Array.from({ length: item.rating || 5 }).map((_, i) => (
                  <FaStar key={i} className="text-sm" />
                ))}
              </div>
              <p className="mt-5 text-lg leading-relaxed text-slate-700 md:text-xl">
                “{review}”
              </p>
              <div className="mt-8 flex flex-col items-center gap-3">
                {photo ? (
                  <img
                    src={photo}
                    alt={name}
                    className="h-14 w-14 rounded-full object-cover ring-4 ring-white shadow-md"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-lg font-bold text-primary-700 ring-4 ring-white shadow-md">
                    {name.charAt(0)}
                  </div>
                )}
                <div>
                  <p className="font-bold text-[#0A1F44]">{name}</p>
                  <p className="text-sm text-slate-500">
                    {[role, company].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>
            </motion.blockquote>
          </AnimatePresence>

          {testimonials.length > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() => setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                className="rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-primary-200 hover:text-primary-700"
              >
                <FaChevronLeft className="text-sm" />
              </button>
              <div className="flex gap-2">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to testimonial ${i + 1}`}
                    onClick={() => setActive(i)}
                    className={`h-2.5 rounded-full transition-all ${
                      i === active ? 'w-8 bg-primary-600' : 'w-2.5 bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => setActive((prev) => (prev + 1) % testimonials.length)}
                className="rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-primary-200 hover:text-primary-700"
              >
                <FaChevronRight className="text-sm" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
