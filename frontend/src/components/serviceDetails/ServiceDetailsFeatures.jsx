import { motion } from 'framer-motion';
import { FaCircleCheck } from 'react-icons/fa6';

export default function ServiceDetailsFeatures({ features }) {
  if (!features?.length) return null;

  return (
    <section className="bg-slate-50 py-20 md:py-24 dark:bg-[#071124]">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary-600 dark:text-[#50d8af]">
            Key Features
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0c2e8a] md:text-4xl dark:text-white">
            What&apos;s Included
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((item, index) => {
            const title = typeof item === 'string' ? item : item?.title || item?.name || '';
            const desc = typeof item === 'object' ? item?.description || item?.desc || '' : '';
            if (!title) return null;
            return (
              <motion.article
                key={`${title}-${index}`}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: Math.min(index * 0.04, 0.2) }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-[#E8EEF8] bg-white p-6 shadow-sm transition-all hover:border-[#50d8af]/60 hover:shadow-md dark:border-slate-700/80 dark:bg-[#0e1a33]"
              >
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0c2e8a]/10 text-[#0c2e8a] dark:bg-[#0c2e8a] dark:text-[#50d8af]">
                    <FaCircleCheck className="text-sm" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#0c2e8a] dark:text-white">{title}</h3>
                    {desc ? (
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {desc}
                      </p>
                    ) : null}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
