import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaArrowRight, FaAward, FaRocket, FaUsers,
  FaFaceSmile, FaGlobe, FaHeadset, FaStar,
} from 'react-icons/fa6';
import AnimatedCounter from '../ui/AnimatedCounter';
import { fadeLeft, fadeRight, fadeUp, stagger } from './motion';
import {
  heroBadges,
  companyHighlights,
  heroTrustStats,
  heroCompanyDescription,
} from '../../data/homeData';
import heroImage from '../../assets/hero.png';
import { useQuery } from '@tanstack/react-query';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { resolveMediaUrl } from '../../utils/mediaUrl';

const highlightIcons = { FaAward, FaRocket, FaUsers, FaFaceSmile, FaGlobe, FaHeadset };
const statIcons = { FaAward, FaUsers, FaRocket, FaFaceSmile, FaStar };

const badgePositions = {
  'top-left': '-left-4 top-6 sm:-left-8 sm:top-8',
  'top-right': '-right-4 top-10 sm:-right-8 sm:top-12',
  'bottom-left': '-left-3 bottom-8 sm:-left-6 sm:bottom-10',
  'bottom-right': '-right-3 bottom-6 sm:-right-6 sm:bottom-8',
};

export default function PremiumHero() {
  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });

  const settings = normalizePublicSettings(settingsRes);
  const homeBannerSrc = resolveMediaUrl(settings.homeBanner) || heroImage;
  const companyName = settings.companyName || 'AppZ Makers';
  const tagline = settings.companyTagline || 'Innovative IT Solutions that Drive Growth';
  const description =
    settings.companyDescription ||
    'We partner with ambitious businesses to design, build, and scale enterprise-grade software that delivers measurable impact.';

  return (
    <section className="relative min-h-[90vh] overflow-hidden bg-gradient-to-br from-section via-white to-canvas">
      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 animate-blob rounded-full bg-primary-200/40 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-24 h-96 w-96 animate-blob rounded-full bg-accent-200/30 blur-3xl" style={{ animationDelay: '4s' }} />

      <div className="relative mx-auto min-h-[90vh] max-w-[1400px] px-4 pb-20 pt-[120px] sm:px-6 lg:px-8">
        {/* Balanced 2-column hero row */}
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-[60px]">
          {/* Left — core content, max 560px */}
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

              <motion.h1
                variants={fadeUp}
                className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-primary-900 sm:text-5xl"
              >
                {tagline}
              </motion.h1>

              <motion.p variants={fadeUp} className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
                {description}
              </motion.p>

              <motion.div variants={fadeUp} className="mt-7 flex flex-wrap gap-4">
                <Link to="/contact" className="btn-primary">
                  Book Consultation <FaArrowRight className="text-xs" />
                </Link>
                <Link
                  to="/quotation"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-primary-600 bg-white px-6 py-3.5 font-semibold text-primary-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary-600 hover:text-white hover:shadow-lg"
                >
                  Request Quote
                </Link>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-8">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-primary-700">
                  Company Highlights
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {companyHighlights.map((item) => {
                    const Icon = highlightIcons[item.icon];
                    return (
                      <div
                        key={item.text}
                        className="flex items-start gap-3 rounded-xl border border-slate-100 bg-white/90 px-3 py-2.5 shadow-sm"
                      >
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                          <Icon className="text-sm" />
                        </span>
                        <span className="text-sm font-medium leading-snug text-slate-700">{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right — landscape hero image */}
          <motion.div
            variants={fadeRight}
            initial="hidden"
            animate="show"
            className="relative w-full"
          >
            <div className="absolute -inset-4 -z-10 rounded-[32px] bg-gradient-to-br from-primary-500/20 to-accent-400/15 blur-2xl" />

            <div className="relative">
              <div className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-white/80 shadow-[0_28px_70px_rgba(15,61,222,0.2)] sm:h-[480px] lg:h-[620px]">
                <img
                  src={homeBannerSrc || heroImage}
                  alt={`${companyName} home banner`}
                  className="h-full w-full object-cover object-center"
                  style={{ aspectRatio: '16 / 10' }}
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
                  className={`absolute z-10 animate-float-soft rounded-[18px] border border-white/70 bg-white/75 px-4 py-3 shadow-[0_12px_40px_rgba(15,61,222,0.18)] backdrop-blur-xl sm:px-5 sm:py-4 ${badgePositions[badge.position]}`}
                  style={{ animationDelay: `${i * 1.1}s` }}
                >
                  <div className="text-xl font-extrabold text-primary-900 sm:text-2xl">{badge.value}</div>
                  <div className="text-[11px] font-semibold text-muted sm:text-xs">{badge.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Below hero row — trust stats & description */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-14 rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-lg shadow-primary-900/5 backdrop-blur-sm sm:mt-16 sm:p-6"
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

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mt-10 rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50/80 to-white p-5 sm:mt-12 sm:p-6"
        >
          <h3 className="text-lg font-extrabold text-primary-900 sm:text-xl">
            {heroCompanyDescription.title}
          </h3>
          {heroCompanyDescription.content.split('\n\n').map((paragraph) => (
            <p key={paragraph.slice(0, 32)} className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.95rem]">
              {paragraph}
            </p>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
