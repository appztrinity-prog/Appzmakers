import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  FaStar,
  FaChevronLeft,
  FaChevronRight,
  FaQuoteLeft,
  FaCircleCheck,
  FaComments,
} from 'react-icons/fa6';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import TestimonialQuote from '../ui/TestimonialQuote';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

function ClientAvatar({ name, src, className = 'h-14 w-14' }) {
  const [imgErr, setImgErr] = useState(false);
  const url = resolveMediaUrl(src);

  if (url && !imgErr) {
    return (
      <img
        src={url}
        alt={name}
        onError={() => setImgErr(true)}
        className={`${className} rounded-2xl object-cover ring-2 ring-blue-100 dark:ring-slate-700 shadow-md shrink-0`}
      />
    );
  }

  const initial = (name || '?').charAt(0).toUpperCase();
  return (
    <div
      className={`${className} flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0c2e8a] to-[#0c2e8a] text-xl font-black text-white shadow-md shadow-blue-500/20 ring-2 ring-blue-100 dark:ring-slate-700`}
    >
      {initial}
    </div>
  );
}

export default function AboutTestimonials({ testimonials = [] }) {
  const swiperRef = useRef(null);

  if (!testimonials || !testimonials.length) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#F8FAFC] via-white to-[#F8FAFC] dark:from-[#071124] dark:via-[#0b162d] dark:to-[#071124] py-24 sm:py-32">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[500px] w-[900px] rounded-full bg-gradient-to-tr from-blue-100/40 via-indigo-50/30 to-transparent dark:from-blue-600/15 dark:via-indigo-500/10 dark:to-transparent blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-emerald-50/50 dark:bg-emerald-500/10 blur-3xl" />

      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-4 py-1.5 shadow-xs dark:border-blue-500/30 dark:bg-blue-950/60">
              <FaComments className="text-xs text-[#0c2e8a] dark:text-blue-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#0c2e8a] dark:text-blue-300">
                Client Testimonials
              </span>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0c2e8a] dark:text-white sm:text-4xl lg:text-5xl">
              Trusted Voices, <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-[#0c2e8a] via-blue-600 to-emerald-600 dark:from-blue-400 dark:via-cyan-300 dark:to-emerald-400 bg-clip-text text-transparent">
                Proven Impact
              </span>
            </h2>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300 sm:text-lg leading-relaxed">
              Real feedback from enterprise clients and visionary leaders who count on AppZ Makers to accelerate their digital products.
            </p>
          </div>

          {/* Navigation Controls */}
          {testimonials.length > 3 && (
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                aria-label="Previous review"
                onClick={() => swiperRef.current?.slidePrev()}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:border-[#0c2e8a] hover:bg-[#0c2e8a] hover:text-white hover:shadow-lg hover:shadow-blue-500/20 active:scale-95 cursor-pointer dark:border-slate-700 dark:bg-[#0e1a33] dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-[#0c2e8a] dark:hover:text-white"
              >
                <FaChevronLeft className="text-sm" />
              </button>
              <button
                type="button"
                aria-label="Next review"
                onClick={() => swiperRef.current?.slideNext()}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:border-[#0c2e8a] hover:bg-[#0c2e8a] hover:text-white hover:shadow-lg hover:shadow-blue-500/20 active:scale-95 cursor-pointer dark:border-slate-700 dark:bg-[#0e1a33] dark:text-slate-200 dark:hover:border-blue-500 dark:hover:bg-[#0c2e8a] dark:hover:text-white"
              >
                <FaChevronRight className="text-sm" />
              </button>
            </div>
          )}
        </div>

        {/* 3-at-a-time showcase */}
        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={28}
          slidesPerView={1}
          autoplay={{ delay: 6500, disableOnInteraction: false }}
          pagination={{
            clickable: true,
            dynamicBullets: true,
          }}
          breakpoints={{
            640: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          className="!pb-16"
        >
          {testimonials.map((item, idx) => {
            const review = item.text || item.review || item.testimonial || '';
            const role = item.role || item.position || item.designation || '';
            const company = item.company || item.companyName || '';
            const name = item.name || item.clientName || 'Valued Client';
            const rating = Math.min(5, Math.max(1, Number(item.rating) || 5));

            return (
              <SwiperSlide key={item.id || `${name}-${idx}`} className="!h-auto flex">
                <article className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-blue-400/80 hover:shadow-xl hover:shadow-blue-900/10 dark:border-slate-700/80 dark:bg-[#0e1a33] dark:shadow-black/30 dark:hover:border-blue-500/60 dark:hover:shadow-blue-950/50">
                  {/* Top ambient hover accent gradient */}
                  <div className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-gradient-to-b from-blue-500/10 via-emerald-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 rounded-3xl" />

                  <div>
                    {/* Top Header: Quote Icon + Rating Pill */}
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#0c2e8a] shadow-xs group-hover:bg-[#0c2e8a] group-hover:text-white transition-colors duration-300 dark:bg-blue-950/70 dark:text-blue-400">
                        <FaQuoteLeft className="text-base" />
                      </div>

                      <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 border border-amber-200/60 shadow-2xs dark:bg-amber-950/60 dark:border-amber-600/40">
                        <span className="text-xs font-bold text-amber-800 dark:text-amber-300">{Number(rating).toFixed(1)}</span>
                        <div className="flex items-center text-amber-400">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <FaStar
                              key={i}
                              className={`text-[11px] ${i < rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 dark:text-slate-700'}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Review Text */}
                    <TestimonialQuote
                      text={review}
                      className="text-[15px] sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed font-normal"
                      clampClass="line-clamp-5"
                      previewChars={220}
                    />
                  </div>

                  {/* Author Footer */}
                  <div className="mt-8 border-t border-slate-100 dark:border-slate-700/80 pt-5 flex items-center gap-3.5">
                    <ClientAvatar name={name} src={item.photo || item.clientPhoto || item.avatar} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-[#0c2e8a] dark:text-white text-base truncate group-hover:text-[#0c2e8a] dark:group-hover:text-blue-400 transition-colors">
                          {name}
                        </h4>
                        <FaCircleCheck className="text-emerald-500 dark:text-emerald-400 text-xs shrink-0" title="Verified review" />
                      </div>
                      {(role || company) && (
                        <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                          {[role, company].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>
    </section>
  );
}
