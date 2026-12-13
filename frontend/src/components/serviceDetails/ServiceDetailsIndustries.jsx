import { motion } from 'framer-motion';
import DynamicIcon from '../ui/DynamicIcon';

export default function ServiceDetailsIndustries({ industries }) {
  if (!industries?.length) return null;

  return (
    <section className="bg-white py-20 md:py-24">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary-600">
            Markets
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0c2e8a] md:text-4xl">
            Industries We Serve
          </h2>
          <p className="mt-3 text-slate-500">
            Domain-aware delivery across regulated and high-growth industries.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {industries.map((item, index) => (
            <motion.article
              key={`${item.title}-${index}`}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.03 }}
              whileHover={{ y: -3 }}
              className="rounded-2xl border border-[#E8EEF8] bg-slate-50/80 p-5 transition-shadow hover:bg-white hover:shadow-[0_14px_36px_rgba(15,61,222,0.08)]"
            >
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <DynamicIcon name={item.icon || 'FaBuilding'} className="text-base" />
              </span>
              <h3 className="font-bold text-[#0c2e8a]">{item.title}</h3>
              {item.description ? (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{item.description}</p>
              ) : null}
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
