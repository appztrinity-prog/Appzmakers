import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

function AnimatedCounter({ value, suffix = '', inView }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    let frame;
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setCount(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
}

export default function ServiceDetailsStats({ stats }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  if (!stats?.length) return null;

  return (
    <section className="bg-[#0c2e8a] py-16 md:py-20">
      <div ref={ref} className="container-custom grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.06 }}
            className="text-center"
          >
            <p className="text-3xl font-extrabold text-white md:text-4xl">
              <AnimatedCounter value={stat.value} suffix={stat.suffix} inView={inView} />
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-white/55 md:text-sm">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
