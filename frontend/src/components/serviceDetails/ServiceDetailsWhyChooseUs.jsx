import { motion } from 'framer-motion';
import { FaShieldHalved } from 'react-icons/fa6';

export default function ServiceDetailsWhyChooseUs({ items }) {
  if (!items?.length) return null;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#07163b] via-[#0c2e8a] to-[#081f5c] py-20 text-white md:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: 'radial-gradient(#50d8af 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#50d8af]/20 blur-3xl" />

      <div className="container-custom relative z-10">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
            Why Choose <span className="text-[#50d8af]">AppZ Makers?</span>
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <motion.article
              key={`${item.title}-${index}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: Math.min(index * 0.05, 0.25) }}
              whileHover={{ y: -4 }}
              className="rounded-2xl border border-white/15 bg-white/[0.08] p-6 backdrop-blur-md transition-all hover:border-[#50d8af]/60"
            >
              <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#50d8af] text-[#0c2e8a] shadow-md shadow-[#50d8af]/25">
                <FaShieldHalved className="text-base" />
              </span>
              <h3 className="text-lg font-bold text-white">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 text-sm leading-relaxed text-slate-200/90">
                  {item.description}
                </p>
              ) : null}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
