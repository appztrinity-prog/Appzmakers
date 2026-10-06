import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaArrowRight, FaAward, FaRocket, FaUsers,
  FaFaceSmile, FaStar,
} from 'react-icons/fa6';
import AnimatedCounter from '../ui/AnimatedCounter';
import { fadeLeft, fadeRight, fadeUp, stagger } from './motion';
import {
  heroBadges,
  heroTrustStats,
} from '../../data/homeData';
import heroImage from '../../assets/hero.png';
import { useQuery } from '@tanstack/react-query';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import FormattedText from '../ui/FormattedText';

const statIcons = { FaAward, FaUsers, FaRocket, FaFaceSmile, FaStar };

const badgePositions = {
  'top-left': '-left-3 top-4 sm:-left-6 sm:top-6',
  'top-right': '-right-3 top-8 sm:-right-6 sm:top-10',
  'bottom-left': '-left-2 bottom-4 sm:-left-5 sm:bottom-6',
  'bottom-right': '-right-2 bottom-4 sm:-right-5 sm:bottom-6',
};

export default function PremiumHero() {
  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);
  const homeBannerSrc = resolveMediaUrl(settings.homeBanner) || heroImage;
  const companyName = settings.companyName || 'AppZ Makers';
  const tagline = settings.companyTagline || '';
  const longDescription = settings.companyDescription || '';
  const shortDescription = String(settings.companyShortDescription || '').trim();

  return (
    <>
      {/* First viewport: text + image fully visible without scrolling */}
      <section className="relative overflow-hidden bg-gradient-to-br from-section via-white to-canvas">
        <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 animate-blob rounded-full bg-primary-200/40 blur-3xl" />
        <div
          className="pointer-events-none absolute right-0 top-24 h-96 w-96 animate-blob rounded-full bg-accent-200/30 blur-3xl"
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
                <motion.span variants={fadeUp} className="eyebrow w-fit">
                  <span className="h-2 w-2 rounded-full bg-accent-400" />
                  Welcome to {companyName}
                </motion.span>

                {tagline && (
                  <motion.h1
                    variants={fadeUp}
                    className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-tight text-primary-900 sm:mt-5 sm:text-4xl lg:text-5xl"
                  >
                    {tagline}
                  </motion.h1>
                )}

                {shortDescription && (
                  <motion.p variants={fadeUp} className="mt-4 text-base leading-relaxed text-muted sm:mt-5 sm:text-lg">
                    {shortDescription}
                  </motion.p>
                )}

                <motion.div variants={fadeUp} className="mt-6 flex flex-wrap gap-4 sm:mt-7">
                  <Link to="/consultation" className="btn-primary">
                    Book Consultation <FaArrowRight className="text-xs" />
                  </Link>
                  <Link
                    to="/quotation"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary-600 bg-white px-6 py-3.5 font-semibold text-primary-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-600 hover:text-white hover:shadow-lg"
                  >
                    Request Quote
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
              <div className="absolute -inset-3 -z-10 rounded-[28px] bg-gradient-to-br from-primary-500/20 to-accent-400/15 blur-2xl sm:-inset-4 sm:rounded-[32px]" />

              <div className="relative">
                {/* Viewport-capped height so the full image stays on screen */}
                <div
                  className="relative h-[min(42vh,320px)] w-full overflow-hidden rounded-[22px] border border-white/80 shadow-[0_28px_70px_rgba(15,61,222,0.2)] sm:h-[min(48vh,420px)] sm:rounded-[28px] lg:h-[min(calc(100dvh-var(--navbar-height,92px)-5.5rem),560px)]"
                >
                  <img
                    src={homeBannerSrc || heroImage}
                    alt={`${companyName} home banner`}
                    className="h-full w-full object-cover object-center"
                    loading="eager"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-primary-900/15 via-transparent to-accent-400/10" />
                </div>

                {heroBadges.map((badge, i) => (
                  <motion.div
                    key={badge.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.12, duration: 0.45 }}
                    className={`absolute z-10 animate-float-soft rounded-[16px] border border-white/70 bg-white/75 px-3 py-2.5 shadow-[0_12px_40px_rgba(15,61,222,0.18)] backdrop-blur-xl sm:rounded-[18px] sm:px-4 sm:py-3 ${badgePositions[badge.position]}`}
                    style={{ animationDelay: `${i * 1.1}s` }}
                  >
                    <div className="text-lg font-extrabold text-primary-900 sm:text-xl">{badge.value}</div>
                    <div className="text-[10px] font-semibold text-muted sm:text-xs">{badge.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-b from-canvas to-white px-4 pb-6 pt-2 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1400px]">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-lg shadow-primary-900/5 backdrop-blur-sm sm:p-6"
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {heroTrustStats.map((stat) => {
                const Icon = statIcons[stat.icon];
                return (
                  <div
                    key={stat.label}
                    className="group rounded-xl px-2 py-3 text-center transition-all duration-300 hover:-translate-y-1 hover:bg-primary-50/60"
                  >
                    <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white shadow-md shadow-primary-600/20 transition-transform group-hover:scale-110">
                      <Icon className="text-sm" />
                    </span>
                    <div className="text-xl font-extrabold text-primary-900 sm:text-2xl">
                      <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="mt-1 text-xs font-bold text-primary-800">{stat.label}</div>
                    <div className="mt-0.5 hidden text-[10px] text-muted lg:block">{stat.desc}</div>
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
              className="relative mt-12 overflow-hidden rounded-[1.75rem] border border-primary-100/70 sm:mt-16"
            >
              {/* Soft abstract gradient atmosphere */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-accent-50/70"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-primary-400/15 blur-3xl"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-accent-400/20 blur-3xl"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.35]"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 18% 20%, rgba(15,61,222,0.08) 0%, transparent 42%), radial-gradient(circle at 82% 78%, rgba(35,213,171,0.12) 0%, transparent 46%)',
                }}
                aria-hidden
              />

              <div className="relative mx-auto max-w-3xl px-6 py-10 sm:px-10 sm:py-14">
                <h2 className="text-2xl font-extrabold tracking-tight text-primary-900 sm:text-3xl">
                  About {companyName}
                </h2>
                <div className="mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-primary-600 to-accent-400" aria-hidden />
                <FormattedText
                  text={longDescription}
                  className="mt-6 text-[1.05rem] text-slate-600 sm:text-lg [&>p]:mb-5 [&>p]:max-w-none [&>p]:leading-[1.8] sm:[&>p]:mb-6 sm:[&>p]:leading-[1.85]"
                />
              </div>
            </motion.section>
          )}
        </div>
      </section>
    </>
  );
}
