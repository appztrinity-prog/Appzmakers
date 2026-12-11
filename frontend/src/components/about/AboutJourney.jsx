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
  FaCircleCheck,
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

  // Parse custom journey items from admin settings if provided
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

  const title =
    settings?.journeyTitle ||
    'Milestones That Shaped AppZ Makers';
  const subtitle =
    settings?.journeySubtitle ||
    'A decade and a half of engineering breakthroughs, innovation, and trusted partnerships across the globe.';

  const [activeIndex, setActiveIndex] = useState(0);

  const currentItem = items[activeIndex] || items[0];
  const IconComponent = milestoneIcons[activeIndex % milestoneIcons.length];

  return (
    <section id="journey" className="relative scroll-mt-44 overflow-hidden bg-gradient-to-b from-slate-900 via-[#071630] to-[#0c2e8a] py-24 sm:py-32 text-white">
      {/* Background radial glow effects */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 h-[500px] w-[900px] rounded-full bg-gradient-to-b from-primary-600/15 via-[#34D399]/10 to-transparent blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#34D399]/10 blur-[100px]" />
      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-blue-600/15 blur-[100px]" />

      <div className="container-custom relative z-10">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-[#34D399] animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#34D399]">
              Our Journey & Heritage
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-white"
          >
            {title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="mt-4 text-base sm:text-lg text-slate-300/90 leading-relaxed max-w-2xl mx-auto"
          >
            {subtitle}
          </motion.p>
        </div>

        {/* Interactive Timeline Stepper / Track */}
        <div className="mt-16 sm:mt-20">
          {/* Timeline Nav Bar */}
          <div className="relative mx-auto max-w-5xl px-4">
            {/* Horizontal Track Line */}
            <div className="absolute top-1/2 left-8 right-8 -translate-y-1/2 h-1 bg-white/10 rounded-full hidden md:block">
              <motion.div
                className="h-full bg-gradient-to-r from-primary-500 via-[#34D399] to-primary-400 rounded-full"
                animate={{
                  width: `${(activeIndex / Math.max(items.length - 1, 1)) * 100}%`,
                }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
              />
            </div>

            {/* Stepper Buttons (horizontal scrolling on mobile) */}
            <div className="flex items-center justify-between gap-3 overflow-x-auto pb-4 md:pb-0 scrollbar-none">
              {items.map((item, index) => {
                const isActive = index === activeIndex;
                const isPast = index < activeIndex;

                return (
                  <button
                    key={item.year || index}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className="group relative z-10 flex flex-col items-center shrink-0 cursor-pointer focus:outline-none transition-transform hover:scale-105"
                  >
                    {/* Node circle */}
                    <div
                      className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl border-2 transition-all duration-300 shadow-lg ${
                        isActive
                          ? 'border-[#34D399] bg-gradient-to-br from-[#34D399] to-emerald-600 text-slate-950 font-black shadow-[#34D399]/30 scale-110'
                          : isPast
                            ? 'border-primary-500 bg-primary-950/80 text-primary-300 shadow-primary-900/40'
                            : 'border-white/15 bg-slate-900/80 text-slate-400 hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {isPast ? (
                        <FaCircleCheck className="text-base text-[#34D399]" />
                      ) : (
                        <span className="text-xs sm:text-sm font-bold tracking-tight">
                          {item.year ? item.year.slice(-2) : `'${index + 1}`}
                        </span>
                      )}
                    </div>

                    {/* Year Label */}
                    <span
                      className={`mt-2.5 text-xs sm:text-sm font-bold transition-colors ${
                        isActive
                          ? 'text-[#34D399]'
                          : isPast
                            ? 'text-primary-300'
                            : 'text-slate-400 group-hover:text-slate-200'
                      }`}
                    >
                      {item.year || `Phase ${index + 1}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Milestone Spotlight Card */}
          <div className="mt-10 sm:mt-12 mx-auto max-w-4xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.98 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-white/[0.08] via-white/[0.04] to-transparent p-6 sm:p-10 backdrop-blur-xl shadow-2xl shadow-black/40"
              >
                {/* Background decorative watermark */}
                <div className="pointer-events-none absolute -right-6 -bottom-8 select-none text-8xl sm:text-9xl font-black text-white/[0.03]">
                  {currentItem.year}
                </div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#34D399] to-primary-600 text-slate-950 font-bold shadow-md shadow-[#34D399]/20">
                        <IconComponent className="text-lg" />
                      </span>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#34D399]">
                          Milestone Year
                        </span>
                        <div className="text-2xl sm:text-3xl font-extrabold text-white">
                          {currentItem.year}
                        </div>
                      </div>
                    </div>

                    <h3 className="mt-5 text-xl sm:text-2xl font-bold text-white tracking-tight">
                      {currentItem.title}
                    </h3>

                    <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                      {currentItem.description || currentItem.desc}
                    </p>
                  </div>

                  {/* Navigation controls */}
                  <div className="flex items-center gap-3 self-end md:self-center border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-8">
                    <button
                      type="button"
                      disabled={activeIndex === 0}
                      onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/15 hover:border-white/30 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                      aria-label="Previous milestone"
                    >
                      <FaChevronLeft className="text-sm" />
                    </button>
                    <span className="text-xs font-semibold text-slate-400">
                      {activeIndex + 1} / {items.length}
                    </span>
                    <button
                      type="button"
                      disabled={activeIndex === items.length - 1}
                      onClick={() => setActiveIndex((prev) => Math.min(items.length - 1, prev + 1))}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/15 hover:border-white/30 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                      aria-label="Next milestone"
                    >
                      <FaChevronRight className="text-sm" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Grid Overview of All Milestones for Quick Browsing */}
          <div className="mt-14 sm:mt-16 mx-auto max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                All Milestones at a Glance
              </h4>
              <span className="text-xs text-slate-500">
                Click any milestone to inspect
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, idx) => {
                const isSelected = idx === activeIndex;
                const Icon = milestoneIcons[idx % milestoneIcons.length];

                return (
                  <motion.div
                    key={item.year || idx}
                    whileHover={{ y: -4 }}
                    onClick={() => setActiveIndex(idx)}
                    className={`cursor-pointer rounded-2xl border p-5 transition-all duration-200 ${
                      isSelected
                        ? 'border-[#34D399] bg-gradient-to-br from-white/[0.12] to-white/[0.04] shadow-lg shadow-[#34D399]/10'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-extrabold px-2.5 py-1 rounded-lg ${
                          isSelected
                            ? 'bg-[#34D399] text-slate-950 font-black'
                            : 'bg-white/10 text-primary-300'
                        }`}
                      >
                        {item.year}
                      </span>
                      <Icon
                        className={`text-sm ${
                          isSelected ? 'text-[#34D399]' : 'text-slate-500'
                        }`}
                      />
                    </div>
                    <h5 className="mt-3 text-base font-bold text-white line-clamp-1">
                      {item.title}
                    </h5>
                    <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {item.description || item.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
