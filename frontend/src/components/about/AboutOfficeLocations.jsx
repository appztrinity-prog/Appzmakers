import { motion } from 'framer-motion';
import { FaLocationDot, FaPhone, FaEnvelope } from 'react-icons/fa6';

export default function AboutOfficeLocations({ branches = [] }) {
  if (!branches || branches.length === 0) return null;

  return (
    <section id="office-locations" className="scroll-mt-44 section-padding bg-[#F8FAFC]">
      <div className="container-custom">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#34D399]">Global Presence</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0c2e8a] sm:text-4xl">Our Office Locations</h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {branches.map((branch, i) => (
            <motion.div
              key={branch.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-primary-900/5 sm:flex-row"
            >
              <div className="flex-1 p-8">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#0c2e8a]">
                  <FaLocationDot /> {branch.country}
                </div>
                <h3 className="text-2xl font-bold text-[#0c2e8a]">{branch.name}</h3>
                <p className="mt-2 text-sm text-slate-500">{branch.city}</p>
                <p className="mt-4 text-sm text-slate-600">{branch.address}</p>

                <div className="mt-6 space-y-3">
                  {branch.phone && (
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ECFDF5] text-[#22C55E]">
                        <FaPhone />
                      </div>
                      {branch.phone}
                    </div>
                  )}
                  {branch.email && (
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-[#0c2e8a]">
                        <FaEnvelope />
                      </div>
                      {branch.email}
                    </div>
                  )}
                </div>
              </div>
              
              {branch.map_embed_url && (
                <div className="h-64 sm:h-auto sm:w-2/5">
                  <iframe
                    title={`${branch.name} location`}
                    src={branch.map_embed_url}
                    className="h-full w-full border-0"
                    loading="lazy"
                    allowFullScreen
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
