import { motion } from 'framer-motion';

export default function TechnologyGrid({ items = [] }) {
  if (!items.length) return null;

  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
          Tech Stack
        </p>
        <h2 className="section-title text-center">Technologies We Use</h2>
        <div className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-3">
          {items.map((tech) => (
            <motion.span
              key={tech}
              whileHover={{ y: -4, scale: 1.04 }}
              className="rounded-xl border border-[#E8EEF8] bg-canvas px-5 py-3 text-sm font-bold text-primary-900 shadow-sm"
            >
              {tech}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}
