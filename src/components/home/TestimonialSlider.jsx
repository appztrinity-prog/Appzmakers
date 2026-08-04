import { motion } from 'framer-motion';
import { FaQuoteLeft, FaStar } from 'react-icons/fa6';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import { fadeUp, viewport } from './motion';
import { testimonials } from '../../data/homeData';
import 'swiper/css';
import 'swiper/css/pagination';

export default function TestimonialSlider() {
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
              1200: { slidesPerView: 3 },
            }}
            className="!pb-12"
          >
            {testimonials.map((item) => (
              <SwiperSlide key={item.name}>
                <div className="glass-card h-full p-8 transition-all duration-300 hover:-translate-y-1">
                  <FaQuoteLeft className="text-3xl text-primary-600" />
                  <div className="mt-4 flex gap-1 text-accent-400">
                    {Array.from({ length: item.rating }).map((_, i) => (
                      <FaStar key={i} />
                    ))}
                  </div>
                  <p className="mt-5 leading-relaxed text-slate-600">&ldquo;{item.text}&rdquo;</p>
                  <div className="mt-8 flex items-center gap-4 border-t border-slate-100 pt-6">
                    <img src={item.avatar} alt={item.name} className="h-14 w-14 rounded-full object-cover ring-2 ring-primary-100" />
                    <div>
                      <div className="font-bold text-primary-900">{item.name}</div>
                      <div className="text-sm text-muted">{item.role}, {item.company}</div>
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
