import { motion } from 'framer-motion';
import { FaGlobe, FaUsers, FaBuilding } from 'react-icons/fa6';
import { FaBriefcase } from 'react-icons/fa';
import { aboutGlobalPresence } from '../../data/aboutPageData';

const metrics = [
  { icon: FaGlobe, label: 'Countries Served', key: 'countries' },
  { icon: FaUsers, label: 'Clients', key: 'clients' },
  { icon: FaBriefcase, label: 'Projects', key: 'projects' },
  { icon: FaBuilding, label: 'Branches', key: 'branches' },
];

export default function AboutGlobalPresence() {
  const data = aboutGlobalPresence;

  return (
    <section className="section-padding bg-white">
      <div className="container-custom grid items-center gap-12 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#0c2e8a]">Global Presence</p>
          <h2 className="mt-2 text-3xl font-bold text-[#0c2e8a] sm:text-4xl">Delivering across continents</h2>
          <p className="mt-4 text-slate-600">
            AppZ Makers partners with enterprises worldwide through distributed teams, regional support,
            and consistent engineering standards.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.key} className="rounded-2xl border border-slate-100 bg-[#F8FAFC] p-4">
                  <Icon className="text-[#34D399]" />
                  <p className="mt-2 text-2xl font-bold text-[#0c2e8a]">{data[m.key]}+</p>
                  <p className="text-sm text-slate-500">{m.label}</p>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-[28px] border border-slate-100 bg-gradient-to-br from-[#EFF6FF] to-[#ECFDF5] p-8 shadow-xl"
        >
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/8/80/World_map_-_low_resolution.svg"
            alt="World map showing AppZ Makers global presence"
            loading="lazy"
            className="mx-auto w-full max-w-lg opacity-80"
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {data.highlights.map((h) => (
              <div key={h.label} className="rounded-xl bg-white/80 p-3 text-center backdrop-blur">
                <p className="text-sm font-bold text-[#0c2e8a]">{h.label}</p>
                <p className="mt-1 text-xs text-slate-500">{h.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
