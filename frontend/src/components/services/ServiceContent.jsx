import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa6';
import { fadeUp } from '../home/motion';
import ServiceBenefits from './ServiceBenefits';
import RelatedServices from './RelatedServices';

export default function ServiceContent({ activeService, relatedItems, onSelectRelated }) {
  if (!activeService) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeService.id}
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -16 }}
        transition={{ duration: 0.25 }}
      >
        <h2 className="text-3xl font-extrabold text-primary-900 sm:text-4xl">{activeService.heading}</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted">{activeService.description}</p>

        <div className="mt-7 overflow-hidden rounded-[20px] border border-[#E8EEF8] shadow-lg shadow-primary-900/5">
          <img src={activeService.image} alt={activeService.title} className="aspect-[16/8] w-full object-cover" />
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <ServiceBenefits title="Key Benefits" items={activeService.keyBenefits} />
          <ServiceBenefits title="Features" items={activeService.features} />
          <ServiceBenefits title="Technologies Used" items={activeService.technologies} />
          <ServiceBenefits title="Ideal For" items={activeService.idealFor} />
        </div>

        <motion.div variants={fadeUp} initial="hidden" animate="show" className="mt-6 rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
          <h4 className="text-base font-extrabold text-primary-900">Business Benefits</h4>
          <p className="mt-2 text-sm text-muted">
            {(activeService.businessBenefits || []).join(' • ') || 'Custom solutions tailored to your business goals.'}
          </p>
          <Link to="/quotation" className="btn-primary mt-4">
            Get Free Quote <FaArrowRight className="text-xs" />
          </Link>
        </motion.div>

        <RelatedServices relatedItems={relatedItems} activeId={activeService.id} onChange={onSelectRelated} />
      </motion.div>
    </AnimatePresence>
  );
}
