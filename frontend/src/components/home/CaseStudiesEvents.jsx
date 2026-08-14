import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCalendarDays } from 'react-icons/fa6';
import { fadeLeft, fadeRight, viewport } from './motion';
import { publicApi } from '../../api/services';
import { DEFAULT_HERO } from '../../utils/defaultImages';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function CaseStudiesEvents() {
  const { data } = useQuery({
    queryKey: ['case-study-featured'],
    queryFn: publicApi.getFeaturedCaseStudy,
  });

  const { data: eventsData } = useQuery({
    queryKey: ['home-upcoming-event'],
    queryFn: () => publicApi.getUpcomingEvents({ limit: 1 }),
  });
  const liveEvent = eventsData?.data?.[0];

  const featured = data?.data;
  const image = featured?.thumbnail || featured?.hero_image || DEFAULT_HERO;
  const title = featured?.title || 'Latest Case Study';
  const desc =
    featured?.short_description ||
    featured?.outcome ||
    'Explore how we help businesses ship reliable software with measurable impact.';
  const slug = featured?.slug;
  const eventImage = resolveMediaUrl(liveEvent?.banner) || DEFAULT_HERO;
  const eventDate = liveEvent?.event_date
    ? new Date(liveEvent.event_date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  return (
    <section className="section-padding bg-white">
      <div className="container-custom grid gap-8 lg:grid-cols-2">
        <motion.div variants={fadeLeft} initial="hidden" whileInView="show" viewport={viewport}>
          <span className="eyebrow">Case Studies</span>
          <h2 className="section-title mt-5">Latest Case Study</h2>
          <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-slate-100 bg-white shadow-xl shadow-primary-900/5">
            <img src={image} alt={title} className="aspect-[16/10] w-full object-cover" />
            <div className="p-8">
              <h3 className="text-2xl font-bold text-primary-900">{title}</h3>
              <p className="mt-3 leading-relaxed text-muted line-clamp-3">{desc}</p>
              <Link to={slug ? `/case-studies/${slug}` : '/case-studies'} className="btn-primary mt-6">
                {slug ? 'Read More' : 'View Case Studies'} <FaArrowRight className="text-xs" />
              </Link>
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeRight} initial="hidden" whileInView="show" viewport={viewport}>
          <span className="eyebrow">Events</span>
          <h2 className="section-title mt-5">Upcoming Event</h2>
          <div className="relative mt-8 overflow-hidden rounded-[1.75rem] shadow-xl shadow-primary-900/10">
            <img
              src={eventImage}
              alt={liveEvent?.title || 'Upcoming event'}
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-900 via-primary-900/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8">
              {liveEvent ? (
                <>
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
                    <FaCalendarDays className="text-accent-300" />
                    {eventDate}
                  </div>
                  <h3 className="text-2xl font-bold text-white">{liveEvent.title}</h3>
                  <p className="mt-2 text-white/75">{liveEvent.venue || (liveEvent.mode === 'online' ? 'Online' : '')}</p>
                  <div className="mt-6 flex flex-wrap gap-4">
                    <Link to={`/events/${liveEvent.slug}`} className="btn-accent">
                      Register <FaArrowRight className="text-xs" />
                    </Link>
                    <Link to="/events" className="btn-ghost-light">
                      View All
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-2xl font-bold text-white">No upcoming events yet</h3>
                  <p className="mt-2 text-white/75">Published events from the admin calendar will appear here.</p>
                  <Link to="/events" className="btn-ghost-light mt-6 inline-flex">
                    View all events
                  </Link>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
