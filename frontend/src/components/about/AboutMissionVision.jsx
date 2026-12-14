import { motion } from 'framer-motion';
import { FaBullseye, FaEye } from 'react-icons/fa6';
import { useQuery } from '@tanstack/react-query';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';

export default function AboutMissionVision({ sections }) {
  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);

  const missionTitle = settings.missionTitle || sections?.mission?.title || 'Our Mission';
  const missionContent =
    settings.missionContent ||
    sections?.mission?.content ||
    'To empower businesses with cutting-edge technology solutions that drive growth, efficiency, and competitive advantage.';

  const visionTitle = settings.visionTitle || sections?.vision?.title || 'Our Vision';
  const visionContent =
    settings.visionContent ||
    sections?.vision?.content ||
    'To be a global leader in digital transformation, recognized for innovation, quality, and client success.';

  return (
    <section
      id="mission"
      className="relative scroll-mt-44 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50/70 py-20 sm:py-24 dark:from-[#071124] dark:via-[#09152b] dark:to-[#071124]"
    >
      {/* Soft ambient background orbs */}
      <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[#0c2e8a]/10 blur-3xl dark:bg-[#0c2e8a]/25" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#50d8af]/15 blur-3xl dark:bg-[#50d8af]/10" />

      <div className="container-custom relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0c2e8a]/15 bg-[#0c2e8a]/5 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0c2e8a] dark:border-[#50d8af]/35 dark:bg-[#0e1a33] dark:text-[#50d8af]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#50d8af]" />
            Mission &amp; Vision
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#0c2e8a] sm:text-4xl dark:text-white">
            Purpose that guides <span className="text-[#50d8af]">every delivery</span>
          </h2>
        </motion.div>

        {/* Modern Contrasting Split Cards */}
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Mission Card — Deep Brand Navy Editorial */}
          <motion.article
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            className="group relative overflow-hidden rounded-[2rem] border border-[#50d8af]/30 bg-gradient-to-br from-[#0c2e8a] via-[#09236b] to-[#061642] p-8 text-white shadow-[0_24px_60px_-20px_rgba(12,46,138,0.48)] sm:p-10"
          >
            {/* Top mint luminous hairline */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#50d8af] via-[#50d8af]/60 to-transparent" />
            {/* Architectural dot matrix */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.09]"
              style={{
                backgroundImage: 'radial-gradient(#50d8af 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />
            {/* Geometric orbital rings artifact */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 opacity-25 transition-transform duration-700 group-hover:rotate-45"
              viewBox="0 0 220 220"
              fill="none"
            >
              <circle cx="110" cy="110" r="95" stroke="#50d8af" strokeWidth="1" strokeDasharray="5 7" />
              <circle cx="110" cy="110" r="62" stroke="#ffffff" strokeWidth="0.75" strokeOpacity="0.4" />
              <circle cx="110" cy="15" r="3.5" fill="#50d8af" />
            </svg>

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#50d8af]/40 bg-[#50d8af] text-xl text-[#0c2e8a] shadow-lg shadow-[#50d8af]/30 transition-transform duration-300 group-hover:scale-110">
                  <FaBullseye />
                </span>
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#50d8af]/80">
                  01 / Mission
                </span>
              </div>

              <h3 className="mt-7 text-2xl font-extrabold text-white sm:text-3xl">
                {missionTitle}
              </h3>
              <div className="mt-3.5 h-1 w-12 rounded-full bg-[#50d8af]" />
              <p className="mt-5 text-base leading-[1.82] text-slate-200/95">
                {missionContent}
              </p>
            </div>
          </motion.article>

          {/* Vision Card — Crisp Light Glassmorphic Split with Mint Diagonal Artifact */}
          <motion.article
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6 }}
            className="group relative overflow-hidden rounded-[2rem] border border-slate-200/90 bg-white p-8 shadow-[0_24px_60px_-24px_rgba(12,46,138,0.16)] sm:p-10 dark:border-slate-700/80 dark:bg-[#0e1a33] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)]"
          >
            {/* Top navy-to-mint hairline */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0c2e8a] via-[#50d8af] to-transparent" />
            {/* Clipped diagonal mint corner artifact */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 bottom-0 h-44 w-44 bg-gradient-to-tl from-[#50d8af]/25 via-[#50d8af]/8 to-transparent transition-transform duration-500 group-hover:scale-110"
              style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0c2e8a] to-[#1542b8] text-xl text-[#50d8af] shadow-lg shadow-[#0c2e8a]/25 transition-transform duration-300 group-hover:scale-110">
                  <FaEye />
                </span>
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#0c2e8a]/60 dark:text-[#50d8af]/80">
                  02 / Vision
                </span>
              </div>

              <h3 className="mt-7 text-2xl font-extrabold text-[#0c2e8a] sm:text-3xl dark:text-white">
                {visionTitle}
              </h3>
              <div className="mt-3.5 h-1 w-12 rounded-full bg-[#50d8af]" />
              <p className="mt-5 text-base leading-[1.82] !text-slate-700 dark:!text-slate-200">
                {visionContent}
              </p>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
