import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FaQuoteLeft, FaStar } from 'react-icons/fa6';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import { fadeUp, viewport } from './motion';
import { publicApi } from '../../api/services';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import 'swiper/css';
import 'swiper/css/pagination';

function Avatar({ name, src }) {
  const url = resolveMediaUrl(src);
  if (url) {
    return <img src={url} alt={name} className="h-14 w-14 rounded-full object-cover ring-2 ring-primary-100" />;
  }
  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-lg font-bold text-primary-700 ring-2 ring-primary-100">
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
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport} className="mb-14 text-center">
          <span className="eyebrow">Testimonials</span>
          <h2 className="section-title mt-5">What Our Clients Say</h2>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={viewport}>
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={24}
            slidesPerView={1}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            breakpoints={{
              768: { slidesPerView: 2 },
              1200: { slidesPerView: Math.min(3, testimonials.length) },
            }}
            className="!pb-12"
          >
            {testimonials.map((item) => (
              <SwiperSlide key={item.id || item.name}>
                <div className="glass-card h-full p-8 transition-all duration-300 hover:-translate-y-1">
                  <FaQuoteLeft className="text-3xl text-primary-600" />
                  <div className="mt-4 flex gap-1 text-accent-400">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <FaStar key={i} />
                    ))}
                  </div>
                  <p className="mt-5 leading-relaxed text-slate-600">&ldquo;{item.text || item.review}&rdquo;</p>
                  <div className="mt-8 flex items-center gap-4 border-t border-slate-100 pt-6">
                    <Avatar name={item.name} src={item.photo || item.avatar} />
                    <div>
                      <div className="font-bold text-primary-900">{item.name}</div>
                      <div className="text-sm text-muted">
                        {[item.role || item.position, item.company].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>
      </div>
    </section>
  );
}
