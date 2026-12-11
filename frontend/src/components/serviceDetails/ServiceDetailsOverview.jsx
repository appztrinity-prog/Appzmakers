import { motion } from 'framer-motion';
import { FaCheck } from 'react-icons/fa6';
import FormattedText from '../ui/FormattedText';

export default function ServiceDetailsOverview({ overview }) {
  if (!overview) return null;

  return (
    <section className="bg-white py-20 md:py-24">
      <div className="container-custom grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="overflow-hidden rounded-[1.5rem] shadow-[0_24px_60px_rgba(15,61,222,0.12)]"
        >
          <img
            src={overview.image}
            alt={overview.title}
            className="aspect-[5/4] w-full object-cover"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary-600">
            Overview
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0c2e8a] md:text-4xl">
            {overview.title}
          </h2>

          <div className="mt-8 space-y-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Mission</h3>
              <FormattedText className="mt-2 text-base text-slate-600" text={overview.mission} />
            </div>
            {overview.businessValue ? (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Business Value
                </h3>
                <FormattedText
                  className="mt-2 text-base text-slate-600"
                  text={overview.businessValue}
                />
              </div>
            ) : null}
            <div>
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">
                Key Benefits
              </h3>
              <ul className="space-y-2.5">
                {(overview.benefits || []).map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-slate-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#50d8af]/15 text-[#0c2e8a]">
                      <FaCheck className="text-[10px]" />
                    </span>
                    <span className="text-[15px] leading-snug">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
