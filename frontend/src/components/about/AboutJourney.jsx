import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  FaRocket,
  FaAward,
  FaGlobe,
  FaFlag,
  FaArrowTrendUp,
  FaLightbulb,
  FaChevronRight,
  FaChevronLeft,
  FaCompass,
} from 'react-icons/fa6';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { aboutJourneyDefault } from '../../data/aboutPageData';

const milestoneIcons = [
  FaFlag,
  FaRocket,
  FaGlobe,
  FaArrowTrendUp,
  FaAward,
  FaLightbulb,
  FaCompass,
];

export default function AboutJourney({ timeline }) {
  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);

  const parseJourneyItems = (raw) => {
    if (!raw) return null;
    let list = raw;
    if (typeof list === 'string') {
      try {
        list = JSON.parse(list);
      } catch {
        list = null;
      }
    }
    if (Array.isArray(list) && list.length > 0) {
      const valid = list.filter((item) => item && (item.year || item.title));
      if (valid.length > 0) return valid;
    }
    return null;
  };

  const adminItems = parseJourneyItems(settings?.journeyItems);
  const items =
    adminItems ||
    (timeline?.length ? timeline : null) ||
    aboutJourneyDefault;

  const title = settings?.journeyTitle || 'Milestones That Shaped AppZ Makers';
  const subtitle =
    settings?.journeySubtitle ||
    'A decade and a half of engineering breakthroughs, innovation, and trusted partnerships across the globe.';

  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
  const currentItem = items[safeIndex] || items[0];
  const IconComponent = milestoneIcons[safeIndex % milestoneIcons.length];
  const progressPercent = items.length > 1 ? (safeIndex / (items.length - 1)) * 100 : 100;

  const goPrev = () => setActiveIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
  const goNext = () => setActiveIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));

  return (
    <section
      id="journey"
      className="relative scroll-mt-44 overflow-hidden bg-gradient-to-br from-[#061335] via-[#0c2e8a] to-[#071a4d] py-20 text-white sm:py-28"
    >
      {/* Architectural mint dot-grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage: 'radial-gradient(#50d8af 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Animated SVG circuit trace pathways */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        viewBox="0 0 1440 760"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path d="M-40 130 H240 L290 180 H560" stroke="#50d8af" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M1480 610 H1160 L1100 550 H860" stroke="#50d8af" strokeOpacity="0.22" strokeWidth="1.5" />
        <motion.path
          d="M-40 130 H240 L290 180 H560"
          stroke="#50d8af"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0.2, pathOffset: 0 }}
          animate={{ pathOffset: [0, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
        />
        <motion.path
          d="M1480 610 H1160 L1100 550 H860"
          stroke="#50d8af"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0.22, pathOffset: 0 }}
          animate={{ pathOffset: [0, 1] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'linear', delay: 1.4 }}
        />
        <circle cx="560" cy="180" r="4" fill="#50d8af" />
        <circle cx="860" cy="550" r="4" fill="#50d8af" />
      </svg>

      {/* Ambient glow orbs */}
      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-[#50d8af]/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-12 h-96 w-96 rounded-full bg-[#50d8af]/15 blur-3xl" />

      <div className="container-custom relative z-10">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl"
          >
            {title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.14 }}
            className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-200/85 sm:text-lg"
          >
            {subtitle}
          </motion.p>
        </div>

        {/* Interactive Animated Year Rail */}
        <div className="mx-auto mt-14 max-w-5xl">
          <div className="relative px-2 sm:px-6">
            {/* Base track line */}
            <div className="absolute left-6 right-6 top-1/2 hidden h-[2px] -translate-y-1/2 rounded-full bg-white/15 sm:block" />
            {/* Animated progress fill */}
            <motion.div
              className="absolute left-6 top-1/2 hidden h-[2px] -translate-y-1/2 rounded-full bg-gradient-to-r from-[#50d8af] to-white shadow-[0_0_12px_rgba(80,216,175,0.8)] sm:block"
              style={{ maxWidth: 'calc(100% - 3rem)' }}
              animate={{ width: `calc(${progressPercent}% - 0px)` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            />

            <div className="relative flex flex-wrap items-center justify-center gap-2.5 sm:flex-nowrap sm:justify-between">
              {items.map((item, idx) => {
                const isActive = idx === safeIndex;
                const isPassed = idx < safeIndex;
                return (
                  <button
                    key={`${item.year}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-extrabold tracking-wide transition-all duration-300 cursor-pointer sm:px-5 sm:py-2.5 sm:text-sm ${
                      isActive
                        ? 'scale-105 border-[#50d8af] bg-[#50d8af] !text-[#0c2e8a] shadow-[0_0_24px_rgba(80,216,175,0.55)]'
                        : isPassed
                          ? 'border-[#50d8af]/50 bg-[#0c2e8a]/90 text-white hover:border-[#50d8af]'
                          : 'border-white/20 bg-white/[0.08] text-slate-200 backdrop-blur-md hover:border-[#50d8af]/60 hover:bg-white/15'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isActive
                          ? 'bg-[#0c2e8a]'
                          : isPassed
                            ? 'bg-[#50d8af]'
                            : 'bg-white/40 group-hover:bg-[#50d8af]'
                      }`}
                    />
                    <span>{item.year || `Step ${idx + 1}`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Milestone Split Showcase Card */}
          <div className="relative mt-10 overflow-hidden rounded-[2rem] border border-white/15 bg-white/[0.07] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.55)] backdrop-blur-xl">
            {/* Luminous top gradient hairline */}
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#50d8af] to-transparent" />

            {/* Rotating orbital wireframe artifact behind stage */}
            <motion.svg
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 opacity-20"
              viewBox="0 0 260 260"
              fill="none"
            >
              <circle cx="130" cy="130" r="112" stroke="#50d8af" strokeWidth="1" strokeDasharray="6 8" />
              <circle cx="130" cy="130" r="76" stroke="#ffffff" strokeWidth="0.75" strokeOpacity="0.5" />
              <circle cx="130" cy="18" r="4" fill="#50d8af" />
            </motion.svg>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentItem?.year}-${safeIndex}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:p-12"
              >
                {/* Left Year Monument + HUD Frame */}
                <div className="relative flex flex-col items-start justify-center lg:col-span-4 lg:border-r lg:border-white/15 lg:pr-8">
                  <div className="relative inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-[#50d8af]/45 bg-[#0c2e8a] text-2xl text-[#50d8af] shadow-[0_0_30px_rgba(80,216,175,0.28)]">
                    <span className="pointer-events-none absolute -left-1.5 -top-1.5 h-3.5 w-3.5 rounded-tl-md border-l-2 border-t-2 border-[#50d8af]" />
                    <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 rounded-br-md border-b-2 border-r-2 border-[#50d8af]" />
                    <IconComponent />
                  </div>

                  <div className="mt-5 text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-[#50d8af] to-white sm:text-6xl">
                    {currentItem?.year}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#50d8af]">
                    <span>
                      Milestone {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                {/* Right Milestone Story */}
                <div className="lg:col-span-8">
                  <h3 className="text-2xl font-extrabold text-white sm:text-3xl">
                    {currentItem?.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-slate-200/90 sm:text-lg">
                    {currentItem?.description || currentItem?.desc}
                  </p>

                  {/* Controls */}
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
                    <div className="flex items-center gap-2">
                      {items.map((_, dotIdx) => (
                        <button
                          key={dotIdx}
                          type="button"
                          onClick={() => setActiveIndex(dotIdx)}
                          aria-label={`View milestone ${dotIdx + 1}`}
                          className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                            dotIdx === safeIndex
                              ? 'w-8 bg-[#50d8af]'
                              : 'w-2 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous milestone"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#50d8af] hover:bg-[#50d8af] hover:!text-[#0c2e8a] cursor-pointer"
                      >
                        <FaChevronLeft className="text-xs" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next milestone"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#50d8af]/60 bg-[#50d8af] !text-[#0c2e8a] shadow-md shadow-[#50d8af]/25 transition hover:brightness-110 cursor-pointer"
                      >
                        <FaChevronRight className="text-xs" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
