import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCalendarDays } from 'react-icons/fa6';
import { fadeLeft, fadeRight, viewport } from './motion';
import { latestCaseStudy, upcomingEvent } from '../../data/homeData';

export default function CaseStudiesEvents() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom grid gap-8 lg:grid-cols-2">
        <motion.div variants={fadeLeft} initial="hidden" whileInView="show" viewport={viewport}>
          <span className="eyebrow">Case Studies</span>
          <h2 className="section-title mt-5">Latest Case Study</h2>
          <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-slate-100 bg-white shadow-xl shadow-primary-900/5">
            <img src={latestCaseStudy.image} alt={latestCaseStudy.title} className="aspect-[16/10] w-full object-cover" />
            <div className="p-8">
              <h3 className="text-2xl font-bold text-primary-900">{latestCaseStudy.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{latestCaseStudy.desc}</p>
              <Link to={`/case-studies/${latestCaseStudy.slug}`} className="btn-primary mt-6">
                Read More <FaArrowRight className="text-xs" />
              </Link>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeRight} initial="hidden" whileInView="show" viewport={viewport}>
          <span className="eyebrow">Events</span>
          <h2 className="section-title mt-5">Upcoming Event</h2>
          <div className="relative mt-8 overflow-hidden rounded-[1.75rem] shadow-xl shadow-primary-900/10">
            <img src={upcomingEvent.image} alt={upcomingEvent.title} className="aspect-[16/10] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-900 via-primary-900/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
                <FaCalendarDays className="text-accent-300" />
                {upcomingEvent.date}
              </div>
              <h3 className="text-2xl font-bold text-white">{upcomingEvent.title}</h3>
              <p className="mt-2 text-white/75">{upcomingEvent.venue}</p>
              <div className="mt-6 flex flex-wrap gap-4">
                <Link to={`/events/${upcomingEvent.slug}`} className="btn-accent">
                  Register <FaArrowRight className="text-xs" />
                </Link>
                <Link to="/events" className="btn-ghost-light">
                  View All
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
