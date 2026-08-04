import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCircleCheck } from 'react-icons/fa6';
import { fadeLeft, fadeRight, fadeUp, stagger, viewport } from './motion';
import { whyChooseFeatures } from '../../data/homeData';

const officeImage = 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1000&q=80';

export default function WhyChoose() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom grid items-center gap-12 lg:grid-cols-2">
        <motion.div variants={fadeLeft} initial="hidden" whileInView="show" viewport={viewport} className="relative">
          <div className="absolute -left-4 -top-4 h-24 w-24 rounded-2xl bg-accent-100" />
          <div className="absolute -bottom-4 -right-4 h-28 w-28 rounded-2xl bg-primary-100" />
          <img
            src={officeImage}
            alt="AppZ Makers professional office"
            className="relative w-full rounded-[1.75rem] border border-slate-100 object-cover shadow-2xl shadow-primary-900/10"
          />
        </motion.div>

        <motion.div variants={fadeRight} initial="hidden" whileInView="show" viewport={viewport}>
          <span className="eyebrow">Why Choose Us</span>
          <h2 className="section-title mt-5">Why Choose AppZ Makers</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            We combine strategic thinking, modern engineering, and premium design to deliver
            technology solutions that are reliable, scalable, and built for long-term success.
          </p>

          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={viewport} className="mt-8 grid gap-4 sm:grid-cols-2">
            {whyChooseFeatures.map((item) => (
              <motion.div key={item.title} variants={fadeUp} className="rounded-2xl border border-slate-100 bg-canvas p-5">
                <div className="mb-2 flex items-center gap-2 font-bold text-primary-900">
                  <FaCircleCheck className="text-accent-400" />
                  {item.title}
                </div>
                <p className="text-sm leading-relaxed text-muted">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          <Link to="/about" className="btn-primary mt-8">
            Learn More <FaArrowRight className="text-xs" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
