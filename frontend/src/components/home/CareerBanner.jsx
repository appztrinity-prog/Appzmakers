import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import { fadeUp, viewport } from './motion';

const careerImage = 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1400&q=80';

export default function CareerBanner() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-primary-900/15"
        >
          <img src={careerImage} alt="Join AppZ Makers team" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary-900/95 via-primary-900/80 to-primary-900/50" />
          <div className="relative grid gap-8 px-8 py-14 md:px-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-16">
            <div>
              <span className="eyebrow !border-white/20 !bg-white/10 !text-white">Careers</span>
              <motion.h2
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 text-3xl font-extrabold text-white sm:text-4xl"
              >
                Join Our Team
              </motion.h2>
              <motion.div
                initial={{ scaleX: 0, opacity: 0 }}
                whileInView={{ scaleX: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="mt-3.5 h-1 w-12 origin-left rounded-full bg-accent-400"
                aria-hidden
              />
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/80">
                Build your future with AppZ Makers. Work on meaningful products, grow with
                talented teams, and shape the future of enterprise technology.
              </p>
              <Link to="/careers" className="btn-accent mt-8">
                Explore Careers <FaArrowRight className="text-xs" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {['Innovative Projects', 'Global Clients', 'Career Growth'].map((item) => (
                <div key={item} className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 text-center font-semibold text-white backdrop-blur lg:text-left">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
