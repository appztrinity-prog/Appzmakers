import { motion } from 'framer-motion';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function AboutAwards({ awards = [] }) {
  const list = Array.isArray(awards) ? awards : [];

  return (
    <section id="awards" className="scroll-mt-44 section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">Awards and Participants</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">Recognition for excellence</h2>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center text-slate-500">
            Awards and Participants will appear here once they are published.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((award, i) => (
              <motion.article
                key={award.id || `${award.title}-${i}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-lg shadow-primary-900/5 transition-transform hover:-translate-y-1"
              >
                {award.image ? (
                  <img
                    src={resolveMediaUrl(award.image)}
                    alt={award.title}
                    loading="lazy"
                    className="mx-auto mb-4 h-20 w-20 rounded-xl object-cover"
                  />
                ) : (
                  <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-xl bg-[#EFF6FF] text-xl font-bold text-[#0F4ED8]">
                    {(award.year || award.title || '?').toString().slice(0, 4)}
                  </div>
                )}
                <h3 className="font-bold text-[#0A1F44]">{award.title}</h3>
                {award.organization && <p className="mt-2 text-sm text-slate-500">{award.organization}</p>}
                {award.year && <p className="mt-1 text-sm font-semibold text-[#0F4ED8]">{award.year}</p>}
                {award.description && <p className="mt-2 text-sm text-slate-500 line-clamp-3">{award.description}</p>}
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
