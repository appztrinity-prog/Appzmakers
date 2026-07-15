import { motion } from 'framer-motion';

export default function IndustryGrid({ items }) {
  return (
    <section className="section-padding bg-section">
      <div className="container-custom">
        <h2 className="section-title text-center">Industries We Serve</h2>
        <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((industry) => (
            <motion.div
              key={industry}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-[#E8EEF8] bg-white p-5 text-center shadow-sm transition-colors hover:border-primary-200"
            >
              <div className="text-sm font-extrabold text-primary-900">{industry}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
