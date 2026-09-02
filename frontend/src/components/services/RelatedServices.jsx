import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { fadeUp } from '../home/motion';
import DynamicIcon from '../ui/DynamicIcon';

export default function RelatedServices({ relatedItems, activeId }) {
  if (!relatedItems?.length) return null;

  return (
    <div className="mt-8">
      <h3 className="text-xl font-extrabold text-primary-900">Related Solutions</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {relatedItems.map((item) => {
          const href = item.slug ? `/services/${item.slug}` : '/services';
          const active = activeId === item.id || activeId === item.slug;
          return (
            <motion.div key={item.id || item.slug} variants={fadeUp} whileHover={{ y: -4 }}>
              <Link
                to={href}
                className={`block rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-primary-300 bg-primary-50'
                    : 'border-[#E8EEF8] bg-white hover:border-primary-200'
                }`}
              >
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                  <DynamicIcon name={item.icon} className="text-sm" />
                </span>
                <div className="text-sm font-bold text-primary-900">{item.title}</div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
