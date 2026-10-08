import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FaQuoteLeft, FaStar } from 'react-icons/fa6';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import { fadeUp, viewport } from './motion';
import { publicApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import TestimonialQuote from '../ui/TestimonialQuote';
import 'swiper/css';
import 'swiper/css/pagination';

function Avatar({ name, src }) {
  const url = resolveMediaUrl(src);
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className="h-12 w-12 rounded-full object-cover ring-2 ring-primary-100"
      />
    );
  }
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-base font-bold text-primary-700 ring-2 ring-primary-100">
      {(name || '?').charAt(0)}
    </div>
  );
}

export default function TestimonialSlider() {
  const { data } = useQuery({
    queryKey: ['home-testimonials'],
    queryFn: () => publicApi.getTestimonials({ limit: 12 }),
  });
  const testimonials = data?.data || [];

  if (!testimonials.length) return null;

  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mb-14 text-center"
        >
          <span className="eyebrow">Testimonials</span>
          <h2 className="section-title mt-5">What Our Clients Say</h2>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport}>
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={24}
            slidesPerView={1}
            autoplay={{ delay: 5500, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            breakpoints={{
              768: { slidesPerView: 2 },
              1200: { slidesPerView: Math.min(3, testimonials.length) },
            }}
            className="!pb-12"
          >
            {testimonials.map((item) => {
              const review = item.text || item.review || item.testimonial || '';
              const roleLine = [item.role || item.position, item.company]
                .filter(Boolean)
                .join(' · ');

              return (
                <SwiperSlide key={item.id || item.name} className="!h-auto">
                  <article className="glass-card flex h-full min-h-[320px] flex-col p-7 transition-all duration-300 hover:-translate-y-1 sm:p-8">
                    <div className="flex items-start justify-between gap-3">
                      <FaQuoteLeft className="text-2xl text-primary-600/80" />
                      <div className="flex gap-0.5 text-accent-400">
                        {Array.from({ length: Math.min(5, item.rating || 5) }).map((_, i) => (
                          <FaStar key={i} className="text-sm" />
                        ))}
                      </div>
                    </div>

                    <TestimonialQuote
                      text={review}
                      className="mt-5 flex-1"
                      clampClass="line-clamp-5"
                      previewChars={200}
                    />

                    <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                      <Avatar name={item.name} src={item.photo || item.avatar} />
                      <div className="min-w-0">
                        <div className="truncate font-bold text-primary-900">{item.name}</div>
                        {roleLine ? (
                          <div className="truncate text-sm text-muted">{roleLine}</div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </motion.div>
      </div>
    </section>
  );
}
