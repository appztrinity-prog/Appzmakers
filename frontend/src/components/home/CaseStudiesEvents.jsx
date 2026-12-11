import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  FaArrowRight,
  FaArrowUpRightFromSquare,
  FaCalendarDays,
  FaLocationDot,
  FaBriefcase,
} from 'react-icons/fa6';
import { fadeLeft, fadeRight, fadeUp, viewport } from './motion';
import SectionTitle from './SectionTitle';
import { publicApi } from '../../api/services';
import { DEFAULT_HERO } from '../../utils/defaultImages';
import { resolveMediaUrl } from '../../utils/mediaUrl';

export default function CaseStudiesEvents() {
  const { data } = useQuery({
    queryKey: ['case-study-featured'],
    queryFn: publicApi.getFeaturedCaseStudy,
  });

  const { data: eventResult } = useQuery({
    queryKey: ['home-featured-event'],
    queryFn: async () => {
      const upcoming = await publicApi.getUpcomingEvents({ limit: 1 });
      const firstUpcoming = upcoming?.data?.[0];
      if (firstUpcoming) return { event: firstUpcoming, isPast: false };
      const past = await publicApi.getPastEvents({ limit: 1 });
      const lastPast = past?.data?.[0];
      if (lastPast) return { event: lastPast, isPast: true };
      return { event: null, isPast: false };
    },
  });
  const liveEvent = eventResult?.event || null;
  const isPastEvent = Boolean(eventResult?.isPast);

  const featured = data?.data;
  const image =
    resolveMediaUrl(featured?.thumbnail || featured?.hero_image) || DEFAULT_HERO;
  const title = featured?.title || 'Latest Case Study';
  const desc =
    featured?.short_description ||
    featured?.outcome ||
    'Explore how we help businesses ship reliable software with measurable impact.';
  const slug = featured?.slug;
  const industry = featured?.industry || featured?.category || featured?.client_name;

  const eventImage = resolveMediaUrl(liveEvent?.banner) || DEFAULT_HERO;
  const eventDateObj = liveEvent?.event_date ? new Date(liveEvent.event_date) : null;
  const eventDay = eventDateObj ? eventDateObj.toLocaleDateString(undefined, { day: '2-digit' }) : '';
  const eventMonth = eventDateObj
    ? eventDateObj.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()
    : '';
  const eventDateLong = eventDateObj
    ? eventDateObj.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
    : '';
  const eventVenue = liveEvent?.venue || (liveEvent?.mode === 'online' ? 'Online' : '');
  const eventDesc =
    liveEvent?.short_description ||
    liveEvent?.description?.replace(/<[^>]*>/g, '') ||
    'Join our team and industry experts for insights, networking and live demos.';

  return (
    <section className="section-padding relative overflow-hidden bg-gradient-to-b from-white via-slate-50/70 to-white dark:bg-none dark:bg-[#071124]">
      {/* Ambient background artifacts */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-[#0c2e8a]/10 blur-3xl dark:bg-[#0c2e8a]/25" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#50d8af]/15 blur-3xl dark:bg-[#50d8af]/10" />

      <div className="container-custom relative">
        {/* Section header */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mb-8 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <SectionTitle title="Our Latest Work & Events" highlight="Work & Events" />
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base dark:text-slate-300">
              See the results we deliver for clients and stay connected with our latest events.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/case-studies"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0c2e8a] transition hover:border-[#0c2e8a] hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-[#0e1a33] dark:text-slate-100 dark:hover:border-[#50d8af]"
            >
              All case studies
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0c2e8a] transition hover:border-[#0c2e8a] hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-[#0e1a33] dark:text-slate-100 dark:hover:border-[#50d8af]"
            >
              All events
            </Link>
          </div>
        </motion.div>

        {/* Modern Full-Width Split-Screen Showcase with Geometric Artifacts */}
        <div className="relative overflow-hidden rounded-[2rem] border border-slate-200/80 bg-[#08194a] shadow-[0_24px_70px_-24px_rgba(12,46,138,0.45)] dark:border-slate-700/80">
          {/* Architectural dot-grid artifact overlay across split */}
          <div
            className="pointer-events-none absolute inset-0 z-10 opacity-[0.07]"
            style={{
              backgroundImage: 'radial-gradient(circle, #50d8af 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* Center split-screen glowing divider artifact (desktop) */}
          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden -translate-x-1/2 lg:flex lg:flex-col lg:items-center lg:justify-center">
            <div className="h-full w-px bg-gradient-to-b from-transparent via-[#50d8af]/70 to-transparent" />
            <div className="absolute flex h-11 w-11 items-center justify-center rounded-full border border-[#50d8af]/60 bg-[#0c2e8a] shadow-[0_0_25px_rgba(80,216,175,0.45)]">
              <span className="h-3 w-3 rotate-45 rounded-[3px] bg-[#50d8af]" />
            </div>
          </div>

          <div className="grid lg:grid-cols-2">
            {/* LEFT SPLIT PANEL: Featured Case Study */}
            <motion.div
              variants={fadeLeft}
              initial="hidden"
              whileInView="show"
              viewport={viewport}
              className="relative"
            >
              <Link
                to={slug ? `/case-studies/${slug}` : '/case-studies'}
                className="group relative flex min-h-[340px] h-full flex-col justify-between overflow-hidden p-6 sm:p-8 lg:min-h-[390px] lg:p-10 focus:outline-none"
              >
                {/* Full-bleed background photography */}
                <img
                  src={image}
                  alt={title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {/* Deep brand navy directional scrim */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[#061642]/95 via-[#0c2e8a]/85 to-[#0c2e8a]/45 transition-opacity duration-500 group-hover:via-[#0c2e8a]/80" />

                {/* Decorative geometric ring & glow artifact */}
                <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full border border-[#50d8af]/25" />
                <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#50d8af]/20 blur-3xl" />

                {/* Top bar: badge + hover arrow */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#50d8af]/40 bg-[#0c2e8a]/80 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#50d8af] backdrop-blur-md">
                    <FaBriefcase className="text-xs" />
                    Case Study
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#50d8af] group-hover:bg-[#50d8af] group-hover:text-[#0c2e8a]">
                    <FaArrowUpRightFromSquare className="text-xs" />
                  </span>
                </div>

                {/* Main content */}
                <div className="relative z-10 mt-10">
                  {industry ? (
                    <span className="inline-block rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#50d8af] backdrop-blur-sm">
                      {industry}
                    </span>
                  ) : null}
                  <h3 className="mt-3 text-2xl font-extrabold leading-tight text-white transition-colors group-hover:text-[#50d8af] sm:text-[1.7rem] line-clamp-2">
                    {title}
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-200/90 line-clamp-2">
                    {desc}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#50d8af] px-4 py-2 text-xs font-bold text-[#0c2e8a] shadow-md shadow-[#50d8af]/20 transition-all group-hover:gap-3 group-hover:brightness-105">
                      {slug ? 'Read the full story' : 'View case studies'}
                      <FaArrowRight className="text-[11px]" />
                    </span>
                    <span className="hidden text-[11px] font-semibold uppercase tracking-widest text-white/50 sm:inline">
                      01 / Work
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* RIGHT SPLIT PANEL: Upcoming or Last Event */}
            <motion.div
              variants={fadeRight}
              initial="hidden"
              whileInView="show"
              viewport={viewport}
              className="relative border-t border-white/10 lg:border-t-0"
            >
              <Link
                to={liveEvent ? `/events/${liveEvent.slug}` : '/events'}
                className="group relative flex min-h-[340px] h-full flex-col justify-between overflow-hidden p-6 sm:p-8 lg:min-h-[390px] lg:p-10 focus:outline-none"
              >
                {/* Full-bleed event photography */}
                <img
                  src={eventImage}
                  alt={liveEvent?.title || 'Event'}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                {/* Contrasting slate-teal gradient scrim */}
                <div className="absolute inset-0 bg-gradient-to-tl from-[#06132b]/95 via-[#0a2342]/88 to-[#0d3b4c]/55 transition-opacity duration-500 group-hover:via-[#0a2342]/82" />

                {/* Decorative diagonal ribbon & glass ring artifacts */}
                <div
                  className="pointer-events-none absolute -right-10 bottom-0 h-56 w-56 bg-[#50d8af]/12"
                  style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
                />
                <div className="pointer-events-none absolute -left-14 -bottom-14 h-44 w-44 rounded-full border border-[#50d8af]/20" />

                {/* Top bar: event badge + floating date glass chip */}
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                    <FaCalendarDays className="text-xs text-[#50d8af]" />
                    {liveEvent ? (isPastEvent ? 'Last Event' : 'Upcoming Event') : 'Events'}
                  </span>

                  {liveEvent && eventDay ? (
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#50d8af]/45 bg-[#0c2e8a]/85 text-white shadow-lg backdrop-blur-md">
                      <span className="text-[10px] font-bold tracking-widest text-[#50d8af]">{eventMonth}</span>
                      <span className="text-xl font-extrabold leading-none">{eventDay}</span>
                    </div>
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#50d8af] group-hover:bg-[#50d8af] group-hover:text-[#0c2e8a]">
                      <FaArrowUpRightFromSquare className="text-xs" />
                    </span>
                  )}
                </div>

                {/* Main event content */}
                <div className="relative z-10 mt-10">
                  {liveEvent ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200">
                        {eventDateLong ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 font-medium backdrop-blur-sm">
                            <FaCalendarDays className="text-[11px] text-[#50d8af]" /> {eventDateLong}
                          </span>
                        ) : null}
                        {eventVenue ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 font-medium backdrop-blur-sm">
                            <FaLocationDot className="text-[11px] text-[#50d8af]" /> {eventVenue}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-3 text-2xl font-extrabold leading-tight text-white transition-colors group-hover:text-[#50d8af] sm:text-[1.7rem] line-clamp-2">
                        {liveEvent.title}
                      </h3>
                    </>
                  ) : (
                    <h3 className="text-2xl font-extrabold leading-tight text-white sm:text-[1.7rem]">
                      No events available yet
                    </h3>
                  )}

                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-200/90 line-clamp-2">
                    {liveEvent ? eventDesc : 'Published events from our calendar will appear here. Stay tuned!'}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#50d8af]/60 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition-all group-hover:gap-3 group-hover:border-[#50d8af] group-hover:bg-[#50d8af] group-hover:text-[#0c2e8a]">
                      {liveEvent ? (isPastEvent ? 'View event details' : 'Register now') : 'Browse all events'}
                      <FaArrowRight className="text-[11px]" />
                    </span>
                    <span className="hidden text-[11px] font-semibold uppercase tracking-widest text-white/50 sm:inline">
                      02 / Events
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
