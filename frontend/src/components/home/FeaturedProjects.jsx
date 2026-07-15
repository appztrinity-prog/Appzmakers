import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa6';
import { fadeUp, stagger, viewport } from './motion';
import { featuredProjects } from '../../data/homeData';

export default function FeaturedProjects() {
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
            <span className="eyebrow">Our Recent Work</span>
            <h2 className="section-title mt-5">Solutions We Are Proud Of</h2>
          </div>
          <Link to="/portfolio" className="btn-outline whitespace-nowrap">
            View All Portfolio <FaArrowRight className="text-xs" />
          </Link>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
        >
          {featuredProjects.map((project) => (
            <motion.div key={project.title} variants={fadeUp}>
              <Link to={`/portfolio/${project.slug}`} className="group relative block overflow-hidden rounded-[1.5rem] bg-white shadow-lg shadow-primary-900/5">
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-primary-900/90 via-primary-900/20 to-transparent p-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="text-xs font-bold uppercase tracking-wider text-accent-300">{project.category}</span>
                  <h3 className="mt-1 text-xl font-bold text-white">{project.title}</h3>
                  <p className="mt-1 text-sm text-white/75">{project.tech}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-accent-300">
                    View Project <FaArrowRight className="text-xs" />
                  </span>
                </div>
                <div className="p-5 group-hover:opacity-0">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary-600">{project.category}</span>
                  <h3 className="mt-1 text-lg font-bold text-primary-900">{project.title}</h3>
                  <p className="mt-1 text-sm text-muted">{project.tech}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
