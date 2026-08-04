import { motion } from 'framer-motion';
import { fadeUp } from '../home/motion';
import DynamicIcon from '../ui/DynamicIcon';

export default function RelatedServices({ relatedItems, activeId, onChange }) {
  return (
    <div className="mt-8">
      <h3 className="text-xl font-extrabold text-primary-900">Related Solutions</h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {relatedItems.map((item) => (
          <motion.button
            key={item.id}
            variants={fadeUp}
            whileHover={{ y: -4 }}
            type="button"
            onClick={() => onChange(item.id)}
            className={`rounded-2xl border p-4 text-left transition-all ${
              activeId === item.id
                ? 'border-primary-300 bg-primary-50'
                : 'border-[#E8EEF8] bg-white hover:border-primary-200'
            }`}
          >
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
              <DynamicIcon name={item.icon} className="text-sm" />
            </span>
            <div className="text-sm font-bold text-primary-900">{item.title}</div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
