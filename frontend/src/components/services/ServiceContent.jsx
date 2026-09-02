import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa6';
import { fadeUp } from '../home/motion';
import ServiceBenefits from './ServiceBenefits';
import RelatedServices from './RelatedServices';

export default function ServiceContent({ activeService, relatedItems }) {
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
          <div className="flex flex-wrap gap-3">
            {activeService.slug && (
              <Link to={`/services/${activeService.slug}`} className="btn-outline">
                Full Service Page
              </Link>
            )}
            <Link to="/quotation" className="btn-primary">
              Get Free Quote <FaArrowRight className="text-xs" />
            </Link>
          </div>
        </motion.div>

        <RelatedServices relatedItems={relatedItems} activeId={activeService.id} />
      </motion.div>
    </AnimatePresence>
  );
}
