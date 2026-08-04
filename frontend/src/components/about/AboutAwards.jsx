import { motion } from 'framer-motion';

export default function AboutAwards({ awards = [] }) {
  return (
    <section className="section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">Awards & Certifications</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">Recognition for excellence</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {awards.map((award, i) => (
            <motion.article
              key={award.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-lg shadow-primary-900/5 transition-transform hover:-translate-y-1"
            >
              <img
                src={award.image}
                alt={award.title}
                loading="lazy"
                className="mx-auto mb-4 h-20 w-20 rounded-xl object-cover"
              />
              <h3 className="font-bold text-[#0A1F44]">{award.title}</h3>
              <p className="mt-2 text-sm text-slate-500">{award.organization}</p>
              <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{award.year}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
