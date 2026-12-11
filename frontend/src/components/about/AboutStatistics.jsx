import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { FaFaceSmile, FaClock, FaGlobe, FaBuilding } from 'react-icons/fa6';
import { FaProjectDiagram } from 'react-icons/fa';
import { aboutStatsDefault } from '../../data/aboutPageData';

const icons = {
  FaProjectDiagram, FaFaceSmile, FaClock, FaGlobe, FaBuilding,
};

function Counter({ value, suffix, inView }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    let frame;
    const start = performance.now();
    const duration = 1200;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setN(Math.round(value * p));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);
  return <span>{n}{suffix}</span>;
}

export default function AboutStatistics({ stats }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const items = (stats?.length ? stats : aboutStatsDefault).map((s) => ({
    value: s.numeric_value ?? s.value ?? 0,
    suffix: s.suffix || (String(s.value || '').includes('%') ? '%' : '+'),
    label: s.title || s.label,
    icon: s.icon || 'FaProjectDiagram',
  }));

  return (
    <section ref={ref} className="section-padding bg-gradient-to-br from-[#0c2e8a] via-[#0c2e8a] to-[#0c2e8a]">
      <div className="container-custom grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((stat, i) => {
          const Icon = icons[stat.icon] || FaProjectDiagram;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-white/15 bg-white/10 p-6 text-center backdrop-blur"
            >
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#34D399]/20 text-[#34D399]">
                <Icon />
              </div>
              <p className="text-3xl font-bold text-white">
                <Counter value={Number(stat.value) || 0} suffix={stat.suffix} inView={inView} />
              </p>
              <p className="mt-1 text-sm text-white/70">{stat.label}</p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
