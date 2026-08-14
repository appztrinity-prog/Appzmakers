import { motion } from 'framer-motion';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function AboutPartners({ partners = [] }) {
  const list = Array.isArray(partners) ? partners : [];

  return (
    <section id="partners" className="scroll-mt-44 section-padding bg-white">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0F4ED8]">Partners</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0A1F44] sm:text-4xl">Alliances that scale with you</h2>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-[#F8FAFC] px-6 py-16 text-center text-slate-500">
            Partners will appear here once they are published.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((partner, i) => {
              const href = partner.website && partner.website !== '#' ? partner.website : null;
              const content = (
                <>
                  {partner.logo ? (
                    <img
                      src={resolveMediaUrl(partner.logo)}
                      alt={partner.name}
                      loading="lazy"
                      className="h-12 w-20 rounded-lg bg-white object-contain p-2"
                    />
                  ) : (
                    <div className="flex h-12 w-20 items-center justify-center rounded-lg bg-white text-sm font-bold text-[#0F4ED8]">
                      {(partner.name || '?').charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-bold text-[#0A1F44] group-hover:text-[#0F4ED8]">{partner.name}</h3>
                    {partner.category && (
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#34D399]">{partner.category}</p>
                    )}
                  </div>
                </>
              );

              const className =
                'group flex items-center gap-4 rounded-2xl border border-slate-100 bg-[#F8FAFC] p-5 transition-all hover:-translate-y-1 hover:border-[#0F4ED8]/30 hover:bg-white hover:shadow-lg';

              return href ? (
                <motion.a
                  key={partner.id || `${partner.name}-${i}`}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  className={className}
                >
                  {content}
                </motion.a>
              ) : (
                <motion.div
                  key={partner.id || `${partner.name}-${i}`}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04 }}
                  className={className}
                >
                  {content}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
