import { motion } from 'framer-motion';

export default function TechnologyGrid({ items }) {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <h2 className="section-title text-center">Technologies</h2>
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
