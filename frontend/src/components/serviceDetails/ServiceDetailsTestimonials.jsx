import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaStar,
  FaQuoteLeft,
  FaChevronLeft,
  FaChevronRight,
  FaCircleCheck,
  FaComments,
} from 'react-icons/fa6';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import TestimonialQuote from '../ui/TestimonialQuote';

function ClientAvatar({ name, src, className = 'h-14 w-14' }) {
  const [imgErr, setImgErr] = useState(false);
  const url = resolveMediaUrl(src);

  if (url && !imgErr) {
    return (
      <img
        src={url}
        alt={name}
        onError={() => setImgErr(true)}
        className={`${className} rounded-2xl object-cover ring-2 ring-white shadow-md shrink-0`}
      />
    );
  }

  const initial = (name || '?').charAt(0).toUpperCase();
  return (
    <div
      className={`${className} flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0c2e8a] via-blue-600 to-indigo-800 text-lg font-black text-white shadow-md shadow-blue-500/20 ring-2 ring-white`}
    >
      {initial}
    </div>
  );
}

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
  const name = item.name || item.clientName || 'Valued Client';
  const review = item.review || item.text || item.testimonial || '';
  const role = item.role || item.position || item.designation || '';
  const company = item.company || item.companyName || '';
  const rating = Math.min(5, Math.max(1, Number(item.rating) || 5));

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/60 to-white py-20 md:py-28">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-80 w-[500px] rounded-full bg-blue-100/40 blur-3xl" />

      <div className="container-custom relative z-10">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-4 py-1.5 shadow-sm">
            <FaComments className="text-xs text-[#0c2e8a]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#0c2e8a]">
              Client Feedback
            </span>
          </div>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0c2e8a] md:text-4xl">
            Success Stories for This Service
          </h2>
        </div>

        <div className="relative mx-auto max-w-3xl">
          <AnimatePresence mode="wait">
            <motion.blockquote
              key={active}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35 }}
              className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-8 sm:p-12 shadow-xl shadow-slate-200/60"
            >
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/60 text-[#0c2e8a] shadow-inner">
                  <FaQuoteLeft className="text-lg" />
                </div>

                <div className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 border border-amber-200/60">
                  {Array.from({ length: rating }).map((_, i) => (
                    <FaStar key={i} className="text-xs text-amber-400" />
                  ))}
                </div>
              </div>

              <TestimonialQuote
                text={review}
                className="text-base sm:text-lg text-slate-700 leading-relaxed font-medium"
                clampClass="line-clamp-6"
                previewChars={280}
              />

              <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
                <div className="flex items-center gap-3.5">
                  <ClientAvatar name={name} src={item.photo || item.clientPhoto || item.avatar} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[#0c2e8a] text-base truncate">{name}</span>
                      <FaCircleCheck className="text-emerald-500 text-xs shrink-0" title="Verified client" />
                    </div>
                    {(role || company) && (
                      <p className="mt-0.5 text-xs font-semibold text-slate-500 truncate">
                        {[role, company].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                {testimonials.length > 1 && (
                  <div className="hidden sm:flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Previous testimonial"
                      onClick={() =>
                        setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length)
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-[#0c2e8a] hover:bg-[#0c2e8a] hover:text-white"
                    >
                      <FaChevronLeft className="text-xs" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next testimonial"
                      onClick={() => setActive((prev) => (prev + 1) % testimonials.length)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-[#0c2e8a] hover:bg-[#0c2e8a] hover:text-white"
                    >
                      <FaChevronRight className="text-xs" />
                    </button>
                  </div>
                )}
              </div>
            </motion.blockquote>
          </AnimatePresence>

          {testimonials.length > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to testimonial ${i + 1}`}
                  onClick={() => setActive(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                    i === active ? 'w-8 bg-[#0c2e8a]' : 'w-2.5 bg-slate-200 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
