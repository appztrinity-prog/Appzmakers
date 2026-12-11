import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import DynamicIcon from '../ui/DynamicIcon';
import { fadeUp, stagger, viewport } from './motion';
import SectionTitle from './SectionTitle';
import { publicApi } from '../../api/services';

export default function FeaturedServices() {
  const { data } = useQuery({
    queryKey: ['home-featured-services'],
    queryFn: () => publicApi.getServices({ limit: 6, isFeatured: true, status: 'active' }),
  });

  const apiServices = (data?.data || [])
    .filter((s) => s.isFeatured || s.is_featured)
    .map((s) => ({
      icon: s.icon || 'FaCode',
      title: s.title,
      desc: s.shortDescription || s.short_description || s.description || '',
      slug: s.slug,
    }));

  const services = apiServices;

  if (!services.length) return null;

  return (
    <section className="section-padding bg-section">
      <div className="container-custom">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <span className="eyebrow">What We Do</span>
            <SectionTitle title="Services That Empower Your Business" highlight="Your Business" className="mt-5" />
            <p className="mt-4 text-lg leading-relaxed text-muted">
              End-to-end digital solutions designed to accelerate innovation, improve efficiency,
              and help your business scale with confidence.
            </p>
          </div>
          <Link to="/services" className="btn-outline whitespace-nowrap">
            View All Services <FaArrowRight className="text-xs" />
          </Link>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
        >
          {services.map((service) => (
            <motion.div key={service.title} variants={fadeUp}>
              <div className="group card h-full p-8 hover:-translate-y-1.5">
                <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-lg shadow-primary-600/25 transition-all duration-300 group-hover:from-accent-400 group-hover:to-accent-500">
                  <DynamicIcon name={service.icon} className="text-xl" />
                </span>
                <h3 className="mb-3 text-xl font-bold text-primary-900">{service.title}</h3>
                <p className="mb-6 text-sm leading-relaxed text-muted">{service.desc}</p>
                <Link
                  to={service.slug ? `/services/${service.slug}` : '/services'}
                  className="inline-flex items-center gap-2 text-sm font-bold text-primary-600 transition-all group-hover:gap-3"
                >
                  Learn More <FaArrowRight className="text-xs" />
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
