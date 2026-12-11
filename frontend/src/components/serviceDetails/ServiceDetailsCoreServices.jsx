import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import DynamicIcon from '../ui/DynamicIcon';
import { resolveCoreServiceHref } from '../../utils/serviceMappers';

const themes = {
  blue: {
    iconWrap: 'bg-[#EAF2FF] text-[#0c2e8a] group-hover:bg-[#0c2e8a] group-hover:text-white',
    cardHover: 'hover:bg-[#0c2e8a] hover:border-[#0c2e8a] hover:shadow-[0_18px_40px_rgba(29,78,216,0.22)]',
    link: 'text-[#0c2e8a]',
  },
  green: {
    iconWrap: 'bg-[#ECFDF5] text-[#22C55E] group-hover:bg-[#22C55E] group-hover:text-white',
    cardHover: 'hover:bg-[#22C55E] hover:border-[#22C55E] hover:shadow-[0_18px_40px_rgba(34,197,94,0.22)]',
    link: 'text-[#22C55E]',
  },
};

function resolveAccent(item, index) {
  if (item.accent === 'blue' || item.accent === 'green') return item.accent;
  return index % 2 === 0 ? 'blue' : 'green';
}

export default function ServiceDetailsCoreServices({ items, currentSlug, services = [] }) {
  if (!items?.length) return null;

  return (
    <section className="bg-[#F8FAFC] py-20 md:py-24">
      <div className="container-custom">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#0c2e8a]">
            Capabilities
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0c2e8a] md:text-4xl">
            Our Core Services
          </h2>
          <p className="mt-3 text-slate-500">
            Premium delivery areas tailored for modern enterprise needs.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item, index) => {
            const theme = themes[resolveAccent(item, index)];
            const href = resolveCoreServiceHref(item, { currentSlug, services });

            return (
              <motion.article
                key={item.id || item.slug || item.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: index * 0.04 }}
                className={`group rounded-[18px] border border-[#E8EEF8] bg-white p-7 shadow-[0_6px_20px_rgba(15,31,68,0.05)] transition-all duration-[250ms] ease-out hover:-translate-y-1.5 ${theme.cardHover}`}
              >
                <span
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-[250ms] ease-out ${theme.iconWrap}`}
                >
                  <DynamicIcon name={item.icon} className="text-lg" />
                </span>
                <h3 className="text-lg font-bold text-[#0c2e8a] transition-colors duration-[250ms] group-hover:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 transition-colors duration-[250ms] group-hover:text-white/80">
                  {item.description}
                </p>
                <Link
                  to={href}
                  className={`relative z-10 mt-5 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors duration-[250ms] group-hover:text-white ${theme.link}`}
                >
                  Learn More
                  <FaArrowRight className="text-[10px] transition-transform group-hover:translate-x-0.5" />
                </Link>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
