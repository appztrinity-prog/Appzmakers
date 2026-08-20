import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FaArrowRight, FaEnvelope } from 'react-icons/fa6';
import { homeApi } from '../../api/services';
import { normalizePublicSettings } from '../../api/mappers';
import { resolveMediaUrl } from '../../utils/mediaUrl';
import { DEFAULT_HERO } from '../../utils/defaultImages';

export default function AboutHero() {
  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });
  const settings = normalizePublicSettings(settingsRes);
  const companyName = settings.companyName || 'AppZ Makers';
  const subtitle = settings.companyDescription || settings.companyTagline || '';
  const image = resolveMediaUrl(settings.homeBanner) || DEFAULT_HERO;

  return (
    <section className="relative flex w-full items-center overflow-hidden bg-slate-900 lg:h-[600px]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
          backgroundSize: '40px 20px',
        }}
      />

      <div className="container-custom relative z-10 grid h-full items-center py-16 lg:grid-cols-2 lg:py-0">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full lg:pr-10"
        >
          <nav className="mb-6 flex items-center gap-2 text-sm font-medium">
            <Link to="/" className="text-[#48D0B3] transition-colors hover:text-[#5CE2C6]">Home</Link>
            <span className="text-white/50">{'>'}</span>
            <span className="text-white">About Us</span>
          </nav>

          <div className="mb-6 inline-block rounded-full border border-[#48D0B3] px-4 py-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#48D0B3]">
              ABOUT {companyName.toUpperCase()}
            </span>
          </div>

          <h1 className="text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl">
            About {companyName}
          </h1>

          {subtitle && (
            <p className="mt-6 text-lg leading-relaxed text-slate-300">
              {subtitle}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#overview" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#48D0B3] px-6 py-3.5 text-sm font-bold text-[#061545] shadow-lg shadow-[#48D0B3]/20 transition-all hover:-translate-y-0.5 hover:bg-[#5CE2C6]">
              Explore Company <FaArrowRight />
            </a>
            <Link to="/contact" className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-transparent px-6 py-3.5 text-sm font-bold text-white transition-all hover:border-white/40 hover:bg-white/5">
              <FaEnvelope /> Contact Us
            </Link>
          </div>
        </motion.div>
      </div>

      <div className="absolute right-0 top-0 z-0 hidden h-full w-[55%] overflow-visible lg:block">
        <div className="absolute inset-0 z-10 bg-[#48D0B3]" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }} />
        <div className="absolute inset-0 z-10 bg-slate-800" style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }} />
        <div
          className="absolute inset-0 z-20"
          style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
        >
          <img
            src={image}
            alt={`${companyName} banner`}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/20 mix-blend-multiply" />
        </div>
      </div>
    </section>
  );
}
