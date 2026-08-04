import { motion } from 'framer-motion';
import { fadeUp, stagger, viewport } from './motion';
import { trustedBrands } from '../../data/homeData';

export default function TrustedBrands() {
  return (
    <section className="border-y border-slate-100 bg-white py-10">
      <div className="container-custom">
        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mb-8 text-center text-sm font-semibold uppercase tracking-[0.24em] text-muted"
        >
          Trusted by leading brands
        </motion.p>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 md:gap-x-14"
        >
          {trustedBrands.map((brand) => (
            <motion.div
              key={brand}
              variants={fadeUp}
              className="text-xl font-extrabold tracking-tight text-slate-300 transition-colors duration-300 hover:text-primary-600 md:text-2xl"
            >
              {brand}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
