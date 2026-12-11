import { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  FaQuoteLeft,
  FaStar,
  FaChevronLeft,
  FaChevronRight,
  FaCircleCheck,
} from 'react-icons/fa6';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { fadeUp, viewport } from './motion';
import { publicApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import TestimonialQuote from '../ui/TestimonialQuote';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

function ClientAvatar({ name, src, className = 'h-11 w-11' }) {
  const [imgErr, setImgErr] = useState(false);
  const url = resolveMediaUrl(src);

  if (url && !imgErr) {
    return (
      <img
        src={url}
        alt={name}
        onError={() => setImgErr(true)}
        className={`${className} rounded-xl object-cover ring-1 ring-slate-200 shadow-xs shrink-0`}
      />
    );
  }

  const initial = (name || '?').charAt(0).toUpperCase();
  return (
    <div
      className={`${className} flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-sm font-bold text-white shadow-xs ring-1 ring-primary-200`}
    >
      {initial}
    </div>
  );
}

export default function TestimonialSlider() {
  const swiperRef = useRef(null);
  const { data, isLoading } = useQuery({
    queryKey: ['testimonials-slider'],
    queryFn: () => publicApi.getTestimonials({ limit: 15 }),
    staleTime: 5 * 60 * 1000,
  });

  const testimonials = data?.data || [];

  if (isLoading) {
    return (
      <section className="py-14 sm:py-16 bg-slate-50">
        <div className="container-custom">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-2xl bg-slate-200/70 animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!testimonials.length) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-slate-50/50 to-white py-14 sm:py-16">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[42rem] rounded-full bg-primary-100/30 blur-3xl" />

      <div className="container-custom relative z-10">
        {/* Section Header - Clean & Compact */}
        <div className="mb-8 flex flex-col items-center text-center">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            className="mx-auto flex max-w-2xl flex-col items-center text-center"
          >
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl font-extrabold tracking-tight text-primary-900 sm:text-4xl"
            >
              Trusted by Leaders Worldwide
            </motion.h2>
            <motion.span
              initial={{ scaleX: 0, opacity: 0 }}
              whileInView={{ scaleX: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 h-1 w-12 origin-center rounded-full bg-primary-600"
              aria-hidden
            />
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Discover how our engineering excellence, transparent delivery, and user-centric approach empower companies globally.
            </p>
          </motion.div>
        </div>

        {/* Swiper Slider with Seamless Auto-Sliding */}
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport}>
          <Swiper
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            modules={[Autoplay, Pagination, Navigation]}
            spaceBetween={24}
            slidesPerView={1}
            loop={testimonials.length > 2}
            speed={750}
            autoplay={{
              delay: 3500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            pagination={{
              clickable: true,
              dynamicBullets: true,
            }}
            breakpoints={{
              640: { slidesPerView: 1 },
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="!pb-8"
          >
            {testimonials.map((item, idx) => {
              const review = item.text || item.review || item.testimonial || '';
              const role = item.role || item.position || item.designation || '';
              const company = item.company || item.companyName || '';
              const name = item.name || item.clientName || 'Valued Client';
              const rating = Math.min(5, Math.max(1, Number(item.rating) || 5));

              return (
                <SwiperSlide key={item.id || `${name}-${idx}`} className="!h-auto flex">
                  <article className="group relative flex h-full w-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-[0_2px_12px_-2px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-primary-300 hover:shadow-[0_12px_32px_-6px_rgba(15,78,216,0.14)]">
                    <div>
                      {/* Top Header: Rating Stars + Quote Icon */}
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <FaStar
                              key={i}
                              className={`text-xs ${
                                i < rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                              }`}
                            />
                          ))}
                          <span className="ml-1 text-xs font-bold text-slate-700">
                            {Number(rating).toFixed(1)}
                          </span>
                        </div>

                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600 transition-colors group-hover:bg-primary-600 group-hover:text-white">
                          <FaQuoteLeft className="text-xs" />
                        </div>
                      </div>

                      {/* Review Text */}
                      <TestimonialQuote
                        text={review}
                        className="text-sm sm:text-[15px] text-slate-600 leading-relaxed font-normal"
                        clampClass="line-clamp-4"
                        previewChars={200}
                      />
                    </div>

                    {/* Author Footer */}
                    <div className="mt-6 border-t border-slate-100 pt-4 flex items-center gap-3">
                      <ClientAvatar name={name} src={item.photo || item.clientPhoto || item.avatar} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-primary-900 text-sm truncate group-hover:text-primary-600 transition-colors">
                            {name}
                          </h4>
                          <FaCircleCheck className="text-emerald-500 text-[11px] shrink-0" title="Verified client" />
                        </div>
                        {(role || company) && (
                          <p className="mt-0.5 text-xs text-slate-500 truncate">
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

          {/* Navigation Controls Centered Below */}
          <div className="mt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous review"
              onClick={() => swiperRef.current?.slidePrev()}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-primary-500 hover:bg-primary-50 hover:text-primary-600 active:scale-95 cursor-pointer"
            >
              <FaChevronLeft className="text-xs" />
            </button>
            <button
              type="button"
              aria-label="Next review"
              onClick={() => swiperRef.current?.slideNext()}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-primary-500 hover:bg-primary-50 hover:text-primary-600 active:scale-95 cursor-pointer"
            >
              <FaChevronRight className="text-xs" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
