import { motion } from 'framer-motion';

export default function AboutPartners({ partners = [] }) {
  return (
    <section id="partners" className="scroll-mt-44 section-padding bg-white">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">Partners</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">Alliances that scale with you</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((partner, i) => (
            <motion.a
              key={partner.id}
              href={partner.website || '#'}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-5 transition-all hover:-translate-y-1 hover:border-[#0F4ED8]/30 hover:bg-white hover:shadow-lg"
            >
              <img
                src={partner.logo}
                alt={partner.name}
                loading="lazy"
                className="h-12 w-20 rounded-lg object-contain bg-white p-2"
              />
              <div>
                <h3 className="font-bold text-[#0A1F44] group-hover:text-[#0F4ED8]">{partner.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#34D399]">{partner.category}</p>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
