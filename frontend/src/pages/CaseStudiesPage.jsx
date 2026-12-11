import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { FaSearch, FaArrowRight, FaClock, FaBuilding, FaPlay } from 'react-icons/fa';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { DEFAULT_HERO } from '../utils/defaultImages';
import { motion } from 'framer-motion';
import FormattedText from '../components/ui/FormattedText';
import { homeApi } from '../api/services';
import { normalizePublicSettings } from '../api/mappers';
import { resolveMediaUrl } from '../utils/mediaUrl';

export function CaseStudiesPage() {
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('');
  const [service, setService] = useState('');
  const [country, setCountry] = useState('');
  const [limit, setLimit] = useState(9);
  const gridRef = useRef(null);

  const { data: listData, isLoading } = useQuery({
    queryKey: ['case-studies-filtered', search, industry, service, country, limit],
    queryFn: () =>
      publicApi.getCaseStudies({
        search,
        industry,
        service,
        country,
        limit,
        page: 1,
        status: 'published',
      }),
  });

  const caseStudies = listData?.data || [];

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });
  const settings = normalizePublicSettings(settingsRes);
  const heroBannerSrc = resolveMediaUrl(settings?.pageBanners?.case_studies);

  const filterOptions = useMemo(() => {
    const industries = new Set();
    const services = new Set();
    const countries = new Set();
    caseStudies.forEach((cs) => {
      if (cs.industry) industries.add(cs.industry);
      if (cs.service) services.add(String(cs.service));
      if (cs.country) countries.add(cs.country);
    });
    return {
      industries: [...industries].sort(),
      services: [...services].sort(),
      countries: [...countries].sort(),
    };
  }, [caseStudies]);

  return (
    <>
      <Helmet>
        <title>Case Studies | AppZ Makers</title>
        <meta
          name="description"
          content="Explore real client projects delivered by AppZ Makers across industries and technologies."
        />
      </Helmet>

      <section className="relative w-full bg-[#0c2e8a] overflow-hidden lg:h-[450px] flex items-center">
        {/* Decorative Chevron Pattern Background */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px'
          }}
        />
        
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-[25%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#50d8af] opacity-[0.05] blur-[80px] rounded-full pointer-events-none" />
        
        <div className="container-custom w-full relative z-10 grid lg:grid-cols-2 h-full items-center py-16 lg:py-0">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm font-medium mb-6">
              <Link to="/" className="text-[#50d8af] hover:brightness-110 transition-colors">Home</Link>
              <span className="text-[#D8E5F2]/50">{'>'}</span>
              <span className="text-[#FFFFFF]">Case Studies</span>
            </nav>

            {/* Label */}
            <div className="inline-block rounded-full border border-[#50d8af] px-4 py-1.5 mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#50d8af]">
                CASE STUDIES
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#FFFFFF] leading-[1.1] tracking-tight">
              Projects that <span className="text-[#50d8af]">deliver measurable outcomes</span>
            </h1>
            <p className="mt-6 text-lg text-[#D8E5F2] leading-relaxed max-w-lg">
              Explore real client projects across industries and technologies — challenges we solved, approaches we took, and results that matter.
            </p>

            <div className="mt-8 flex flex-wrap gap-4 items-center">
              <button
                type="button"
                onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#50d8af] px-6 py-3.5 text-sm font-bold text-[#0c2e8a] shadow-lg shadow-[#50d8af]/20 transition-all hover:-translate-y-0.5 hover:brightness-110"
              >
                Explore All <FaArrowRight className="text-xs" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Side - Image and angled shapes */}
        <div className="hidden lg:block absolute top-0 right-0 w-[55%] h-full z-0 overflow-visible">
          {/* Angled background elements to create the teal/cyan ribbon effect */}
          <div className="absolute inset-0 bg-[#50d8af] z-10" style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }} />
          <div className="absolute inset-0 bg-[#0c2e8a] z-10" style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }} />
          
          {/* Main Image Container */}
          <div 
            className="absolute inset-0 z-20 bg-[#0c2e8a]"
            style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
          >
            {heroBannerSrc ? (
              <img 
                src={heroBannerSrc} 
                alt="Technology Business Solutions" 
                className="w-full h-full object-cover"
              />
            ) : null}
            {/* Subtle overlay on image to make it blend naturally with the navy design */}
            <div className="absolute inset-0 bg-[#0c2e8a]/20 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#0c2e8a]/50" />
          </div>
        </div>
      </section>

      <section ref={gridRef} className="section-padding bg-canvas">
        <div className="container-custom">
          <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
            <div className="relative min-w-0 flex-1 lg:max-w-sm">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
              <input
                type="text"
                className="input-field !pl-9"
                placeholder="Search case studies…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="input-field w-full lg:w-44" value={industry} onChange={(e) => setIndustry(e.target.value)}>
              <option value="">All Industries</option>
              {filterOptions.industries.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <select className="input-field w-full lg:w-52" value={service} onChange={(e) => setService(e.target.value)}>
              <option value="">All Services</option>
              {filterOptions.services.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <select className="input-field w-full lg:w-44" value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="">All Countries</option>
              {filterOptions.countries.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <PageLoader />
          ) : caseStudies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center">
              <h2 className="text-xl font-bold text-primary-900">No case studies published yet</h2>
              <p className="mt-2 text-slate-500">Add and publish case studies from the admin dashboard.</p>
            </div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {caseStudies.map((cs) => (
                  <Link
                    key={cs.id || cs.slug}
                    to={`/case-studies/${cs.slug}`}
                    className="group overflow-hidden rounded-2xl border border-[#E8EEF8] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={cs.thumbnail || cs.hero_image || DEFAULT_HERO}
                        alt={cs.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      {(cs.video_url || cs.videoUrl) && (
                        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-full bg-rose-600/90 px-2.5 py-1 text-[11px] font-bold text-white shadow backdrop-blur-sm">
                          <FaPlay className="text-[9px]" /> Video
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <div className="mb-2 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wide text-primary-600">
                        {cs.industry && <span className="rounded-full bg-primary-50 px-2.5 py-1">{cs.industry}</span>}
                        {cs.service && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{cs.service}</span>}
                      </div>
                      <h3 className="text-lg font-bold text-primary-900 line-clamp-2">{cs.title}</h3>
                      <FormattedText
                        as="p"
                        variant="short"
                        className="mt-2 line-clamp-2 text-sm text-slate-500"
                        text={cs.short_description || cs.outcome || cs.challenge}
                      />
                      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                        {cs.duration && (
                          <span className="inline-flex items-center gap-1">
                            <FaClock /> {cs.duration}
                          </span>
                        )}
                        {cs.country && (
                          <span className="inline-flex items-center gap-1">
                            <FaBuilding /> {cs.country}
                          </span>
                        )}
                      </div>
                      {cs.technologies?.length > 0 && (
                        <p className="mt-3 line-clamp-1 text-xs font-medium text-slate-400">
                          {cs.technologies.slice(0, 4).join(' · ')}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>

              {caseStudies.length >= limit && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setLimit((n) => n + 9)}
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default CaseStudiesPage;
