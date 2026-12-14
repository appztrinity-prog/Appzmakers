import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaArrowRight,
  FaAward,
  FaRocket,
  FaUsers,
  FaFaceSmile,
} from 'react-icons/fa6';
import AnimatedCounter from '../ui/AnimatedCounter';
import { fadeLeft, fadeRight, fadeUp, stagger } from './motion';
import {
  heroBadges,
  heroTrustStats,
} from '../../data/homeData';
import { useQuery } from '@tanstack/react-query';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import FormattedText from '../ui/FormattedText';

const statIcons = { FaAward, FaUsers, FaRocket, FaFaceSmile };

const badgePositions = {
  'top-left': '-left-3 top-4 sm:-left-6 sm:top-6',
  'top-right': '-right-3 top-8 sm:-right-6 sm:top-10',
  'bottom-left': '-left-2 bottom-4 sm:-left-5 sm:bottom-6',
  'bottom-right': '-right-2 bottom-4 sm:-right-5 sm:bottom-6',
};

export default function PremiumHero() {
  const { data: settingsRes, isLoading: settingsLoading } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);
  const homeBannerSrc = resolveMediaUrl(settings.pageBanners?.home || settings.homeBanner);
  const companyName = settings.companyName || 'AppZ Makers';
  const tagline = settings.companyTagline || '';
  const longDescription = settings.companyDescription || '';
  const shortDescription = String(settings.companyShortDescription || '').trim();

  return (
    <>
      {/* First viewport: text + image fully visible without scrolling */}
      <section className="relative overflow-hidden bg-gradient-to-br from-section via-white to-canvas dark:from-[#071124] dark:via-[#09152b] dark:to-[#071124]">
        {/* Architectural tech blueprint grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.38] dark:opacity-[0.16]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(12,46,138,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(12,46,138,0.07) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse 80% 75% at 50% 45%, #000 40%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 75% at 50% 45%, #000 40%, transparent 100%)',
          }}
        />

        {/* Animated SVG circuit data-trace lines (left & top tech pathways) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-60 dark:opacity-50"
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Static subtle trace paths */}
          <path
            d="M-40 160 H180 L230 210 H430"
            stroke="#0c2e8a"
            strokeOpacity="0.14"
            strokeWidth="1.5"
          />
          <path
            d="M1480 540 H1210 L1150 480 H920"
            stroke="#50d8af"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <path
            d="M80 680 V560 L140 500 H360"
            stroke="#50d8af"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />

          {/* Animated glowing signal pulses traveling along circuits */}
          <motion.path
            d="M-40 160 H180 L230 210 H430"
            stroke="#50d8af"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0.18, pathOffset: 0, opacity: 0.2 }}
            animate={{ pathOffset: [0, 1], opacity: [0.15, 0.9, 0.15] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
          />
          <motion.path
            d="M1480 540 H1210 L1150 480 H920"
            stroke="#50d8af"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0.2, pathOffset: 0, opacity: 0.2 }}
            animate={{ pathOffset: [0, 1], opacity: [0.2, 0.95, 0.2] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'linear', delay: 1.2 }}
          />
          <motion.path
            d="M80 680 V560 L140 500 H360"
            stroke="#0c2e8a"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0.22, pathOffset: 0, opacity: 0.2 }}
            animate={{ pathOffset: [0, 1], opacity: [0.2, 0.75, 0.2] }}
            transition={{ duration: 5.8, repeat: Infinity, ease: 'linear', delay: 0.6 }}
          />

          {/* Circuit junction nodes */}
          <circle cx="430" cy="210" r="4" fill="#50d8af" fillOpacity="0.7" />
          <circle cx="920" cy="480" r="4" fill="#50d8af" fillOpacity="0.7" />
          <circle cx="360" cy="500" r="3.5" fill="#0c2e8a" fillOpacity="0.45" />
        </svg>

        {/* Ambient brand glow orbs */}
        <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 animate-blob rounded-full bg-[#0c2e8a]/15 blur-3xl dark:bg-[#0c2e8a]/35" />
        <div
          className="pointer-events-none absolute right-0 top-24 h-96 w-96 animate-blob rounded-full bg-[#50d8af]/20 blur-3xl dark:bg-[#50d8af]/15"
          style={{ animationDelay: '4s' }}
        />

        <div
          className="relative mx-auto flex w-full max-w-[1400px] flex-col justify-center px-4 py-10 sm:px-6 lg:min-h-[100dvh] lg:px-8 lg:py-0"
          style={{
            paddingTop: 'calc(var(--navbar-height, 92px) + 1rem)',
            paddingBottom: '1.5rem',
          }}
        >
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <motion.div
              variants={fadeLeft}
              initial="hidden"
              animate="show"
              className="flex justify-center lg:justify-start"
            >
              <motion.div
                variants={stagger}
                initial="hidden"
                animate="show"
                className="w-full max-w-[560px]"
              >
                {tagline && (
                  <motion.h1
                    variants={fadeUp}
                    className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-tight text-primary-900 sm:mt-5 sm:text-4xl lg:text-5xl dark:text-white"
                  >
                    {tagline}
                  </motion.h1>
                )}

                {shortDescription && (
                  <motion.p variants={fadeUp} className="mt-4 text-base leading-relaxed text-muted sm:mt-5 sm:text-lg dark:text-slate-300">
                    {shortDescription}
                  </motion.p>
                )}

                <motion.div variants={fadeUp} className="mt-6 flex flex-wrap gap-4 sm:mt-7">
                  <Link to="/consultation" className="btn-primary">
                    Book Consultation <FaArrowRight className="text-xs" />
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>

            <motion.div
              variants={fadeRight}
              initial="hidden"
              animate="show"
              className="relative w-full"
            >
              {/* Slow-rotating orbital tech wireframe artifact behind banner */}
              <motion.svg
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute -right-12 -top-12 -z-10 hidden h-64 w-64 opacity-40 lg:block dark:opacity-35"
                viewBox="0 0 260 260"
                fill="none"
              >
                <circle cx="130" cy="130" r="118" stroke="#50d8af" strokeWidth="1" strokeDasharray="6 8" />
                <circle cx="130" cy="130" r="86" stroke="#0c2e8a" strokeWidth="1" strokeOpacity="0.45" />
                <circle cx="130" cy="12" r="4" fill="#50d8af" />
                <circle cx="248" cy="130" r="3" fill="#0c2e8a" />
              </motion.svg>

              {/* Soft ambient halo */}
              <div className="absolute -inset-3 -z-10 rounded-[28px] bg-gradient-to-br from-[#0c2e8a]/25 to-[#50d8af]/20 blur-2xl sm:-inset-4 sm:rounded-[32px]" />

              <div className="relative">
                {/* Precision HUD corner brackets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-2 -top-2 z-20 h-6 w-6 rounded-tl-xl border-l-2 border-t-2 border-[#50d8af]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 -right-2 z-20 h-6 w-6 rounded-br-xl border-b-2 border-r-2 border-[#50d8af]"
                />

                {/* Viewport-capped height so the full image stays on screen */}
                <div
                  className="relative h-[min(42vh,320px)] w-full overflow-hidden rounded-[22px] border border-white/80 bg-gradient-to-br from-[#0c2e8a] via-[#133b9e] to-[#0a2368] shadow-[0_28px_70px_rgba(15,61,222,0.2)] sm:h-[min(48vh,420px)] sm:rounded-[28px] lg:h-[min(calc(100dvh-var(--navbar-height,92px)-5.5rem),560px)] dark:border-slate-700/80"
                >
                  {homeBannerSrc ? (
                    <img
                      src={homeBannerSrc}
                      alt={`${companyName} home banner`}
                      className="h-full w-full object-cover object-center"
                      loading="eager"
                      decoding="async"
                    />
                  ) : (
                    <div
                      className={`h-full w-full bg-gradient-to-br from-[#0c2e8a] via-[#163ea8] to-[#50d8af]/40 ${settingsLoading ? 'animate-pulse' : ''
                        }`}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#0c2e8a]/20 via-transparent to-[#50d8af]/10" />

                  {/* Subtle animated light-sweep tech scan across banner */}
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: '-120%' }}
                    animate={{ x: '220%' }}
                    transition={{ duration: 4.5, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                  />
                </div>

                {/* Floating geometric particle accents */}
                <motion.span
                  aria-hidden="true"
                  animate={{ y: [-6, 6, -6], opacity: [0.55, 1, 0.55] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -right-4 top-1/2 hidden h-3 w-3 rotate-45 rounded-[2px] bg-[#50d8af] shadow-[0_0_14px_rgba(80,216,175,0.85)] sm:block"
                />
                <motion.span
                  aria-hidden="true"
                  animate={{ y: [5, -5, 5], opacity: [0.45, 0.9, 0.45] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                  className="pointer-events-none absolute -left-4 top-1/2 hidden h-2.5 w-2.5 rounded-full bg-[#0c2e8a] ring-4 ring-[#50d8af]/30 sm:block"
                />

                {heroBadges.map((badge, i) => (
                  <motion.div
                    key={badge.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.12, duration: 0.45 }}
                    className={`absolute z-10 animate-float-soft rounded-[16px] border border-white/75 bg-white/85 px-3 py-2.5 shadow-[0_12px_40px_rgba(12,46,138,0.18)] backdrop-blur-xl sm:rounded-[18px] sm:px-4 sm:py-3 dark:border-slate-700/80 dark:bg-[#0e1a33]/90 dark:shadow-black/40 ${badgePositions[badge.position]}`}
                    style={{ animationDelay: `${i * 1.1}s` }}
                  >
                    <div className="text-lg font-extrabold text-primary-900 sm:text-xl dark:text-white">{badge.value}</div>
                    <div className="text-[10px] font-semibold text-muted sm:text-xs dark:text-slate-300">{badge.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-b from-canvas to-white px-4 pb-6 pt-2 sm:px-6 lg:px-8 dark:from-[#071124] dark:to-[#091326]">
        <div className="mx-auto max-w-[1400px]">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-lg shadow-primary-900/5 backdrop-blur-sm sm:p-6 dark:border-slate-800 dark:bg-[#0e1a33]/95 dark:shadow-black/30"
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {heroTrustStats.map((stat) => {
                const Icon = statIcons[stat.icon];
                return (
                  <div
                    key={stat.label}
                    className="group rounded-xl px-2 py-3 text-center transition-all duration-300 hover:-translate-y-1 hover:bg-primary-50/60 dark:hover:bg-slate-800/70"
                  >
                    <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-md shadow-primary-600/20 transition-transform group-hover:scale-110">
                      <Icon className="text-sm" />
                    </span>
                    <div className="text-xl font-extrabold text-primary-900 sm:text-2xl dark:text-white">
                      <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="mt-1 text-xs font-bold text-primary-800 dark:text-blue-300">{stat.label}</div>
                    <div className="mt-0.5 hidden text-[10px] text-muted lg:block dark:text-slate-400">{stat.desc}</div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {longDescription && (
            <motion.section
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.25 }}
              className="relative mt-12 overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-[0_24px_65px_-24px_rgba(12,46,138,0.18)] sm:mt-16 dark:border-slate-700/80 dark:bg-[#0e1a33] dark:shadow-[0_24px_55px_-18px_rgba(0,0,0,0.65)]"
            >
              <div className="grid lg:grid-cols-12">
                {/* Left Color Split Panel — Deep Brand Navy + Mint Edge */}
                <div className="relative overflow-hidden bg-gradient-to-br from-[#0c2e8a] via-[#09236b] to-[#061642] px-7 py-10 text-white sm:px-10 sm:py-12 lg:col-span-5 lg:flex lg:flex-col lg:justify-center lg:px-11 lg:py-14">
                  {/* Subtle mint dot-matrix artifact */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-[0.1]"
                    style={{
                      backgroundImage: 'radial-gradient(#50d8af 1px, transparent 1px)',
                      backgroundSize: '24px 24px',
                    }}
                  />
                  {/* Soft ambient mint glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#50d8af]/25 blur-3xl"
                  />
                  {/* Diagonal mint split seam on right edge (desktop) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 hidden w-4 bg-gradient-to-b from-[#50d8af] via-[#3bc99e] to-[#50d8af]/80 lg:block"
                    style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%, 60% 0)' }}
                  />

                  <div className="relative z-10">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#50d8af]/40 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#50d8af] backdrop-blur-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#50d8af]" />
                      Who We Are
                    </span>

                    <motion.h2
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-5 text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl"
                    >
                      About{' '}
                      <span className="text-[#50d8af]">{companyName}</span>
                    </motion.h2>

                    <motion.div
                      initial={{ scaleX: 0, opacity: 0 }}
                      whileInView={{ scaleX: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-4 h-1 w-14 origin-left rounded-full bg-[#50d8af]"
                      aria-hidden="true"
                    />

                    <div className="mt-7 flex flex-wrap items-center gap-2">
                      {['Innovate', 'Build', 'Lead'].map((word) => (
                        <span
                          key={word}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-bold tracking-wide text-white"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#50d8af]" />
                          {word}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Clean Light Split Panel — High-Contrast Narrative */}
                <div className="relative flex flex-col justify-center bg-gradient-to-br from-white via-[#f9fbff] to-[#f2f7ff] px-7 py-10 sm:px-10 sm:py-12 lg:col-span-7 lg:px-12 lg:py-14 dark:from-[#0e1a33] dark:via-[#0d1830] dark:to-[#0b152a]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-[#50d8af]/12 blur-3xl"
                  />
                  <FormattedText
                    text={longDescription}
                    className="relative text-base sm:text-[1.08rem] [&>p]:mb-5 [&>p]:max-w-none [&>p]:leading-[1.85] [&>p]:!text-slate-700 dark:[&>p]:!text-slate-200 [&>p:last-child]:mb-0 [&>p:last-child]:pt-2 [&>p:last-child]:text-lg [&>p:last-child]:font-extrabold [&>p:last-child]:tracking-wide [&>p:last-child]:!text-[#0c2e8a] dark:[&>p:last-child]:!text-[#50d8af]"
                  />
                </div>
              </div>
            </motion.section>
          )}
        </div>
      </section>
    </>
  );
}
