import { motion } from 'framer-motion';
import { FaHeadset, FaRocket, FaTrophy, FaUsers } from 'react-icons/fa6';
import AnimatedCounter from '../ui/AnimatedCounter';
import { fadeUp, viewport } from './motion';
import { successMetrics } from '../../data/homeData';

const iconMap = {
  FaUsers,
  FaRocket,
  FaTrophy,
  FaHeadset,
};

export default function SuccessMetrics() {
  return (
    <section className="bg-white pb-16 md:pb-20 lg:pb-24">
      <div className="container-custom">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-900 via-primary-800 to-primary-900 px-6 py-12 shadow-2xl shadow-primary-900/30 sm:px-10 sm:py-14"
        >
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 animate-glow rounded-full bg-accent-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 left-10 h-64 w-64 rounded-full bg-primary-500/25 blur-3xl" />

          <div className="relative grid grid-cols-2 gap-y-10 lg:grid-cols-4 lg:divide-x lg:divide-white/10">
            {successMetrics.map((stat) => {
              const Icon = iconMap[stat.icon];
              return (
                <div key={stat.label} className="flex items-center gap-4 px-4 lg:justify-center">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-accent-400/40 bg-white/5 text-2xl text-accent-400 shadow-lg shadow-accent-400/10">
                    <Icon />
                  </span>
                  <div>
                    <div className="text-3xl font-extrabold text-white sm:text-4xl">
                      {stat.value !== null ? (
                        <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                      ) : (
                        stat.display
                      )}
                    </div>
                    <div className="text-sm text-primary-100/70">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
