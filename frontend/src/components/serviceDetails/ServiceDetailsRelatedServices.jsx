import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import DynamicIcon from '../ui/DynamicIcon';

export default function ServiceDetailsRelatedServices({ services, categoryName }) {
  if (!services?.length) return null;

  return (
    <section className="bg-slate-50 py-20 md:py-24 dark:bg-[#071124]">
      <div className="container-custom">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary-600 dark:text-[#50d8af]">
              {categoryName || 'More Services'}
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#0c2e8a] md:text-4xl dark:text-white">
              Related Services
            </h2>
            {categoryName ? (
              <p className="mt-2.5 text-sm text-slate-500 sm:text-base dark:text-slate-300">
                Explore other solutions we offer under {categoryName}.
              </p>
            ) : null}
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0c2e8a] transition-all hover:gap-3 dark:text-[#50d8af]"
          >
            View All Services <FaArrowRight className="text-xs" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((item, index) => (
            <motion.article
              key={item.slug || item.id || index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: Math.min(index * 0.05, 0.2) }}
              whileHover={{ y: -4 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8EEF8] bg-white shadow-sm transition-all hover:border-[#50d8af]/60 hover:shadow-xl hover:shadow-primary-900/10 dark:border-slate-700/80 dark:bg-[#0e1a33]"
            >
              {item.image ? (
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-[#091326]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c2e8a]/40 via-transparent to-transparent" />
                </div>
              ) : null}

              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0c2e8a]/10 text-[#0c2e8a] transition-colors group-hover:bg-[#0c2e8a] group-hover:text-white dark:bg-[#0c2e8a] dark:text-[#50d8af]">
                    <DynamicIcon name={item.icon || 'FaCode'} className="text-base" />
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0c2e8a] transition-colors group-hover:text-primary-700 dark:text-white line-clamp-2">
                    {item.title}
                  </h3>
                </div>

                {item.description ? (
                  <p className="mb-5 text-sm leading-relaxed text-slate-600 line-clamp-3 dark:text-slate-300">
                    {item.description}
                  </p>
                ) : null}

                <div className="mt-auto pt-2">
                  <Link
                    to={`/services/${item.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#0c2e8a] transition-all group-hover:gap-3 dark:text-[#50d8af]"
                  >
                    Explore Service <FaArrowRight className="text-xs" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
