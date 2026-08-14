import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { FaSearch, FaArrowRight, FaClock, FaBuilding } from 'react-icons/fa';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import { DEFAULT_HERO } from '../utils/defaultImages';

export function CaseStudiesPage() {
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('');
  const [service, setService] = useState('');
  const [country, setCountry] = useState('');
  const [limit, setLimit] = useState(9);
  const gridRef = useRef(null);

  const { data: featuredData } = useQuery({
    queryKey: ['case-study-featured'],
    queryFn: publicApi.getFeaturedCaseStudy,
  });
  const featured = featuredData?.data;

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

  const heroImage = featured?.hero_image || featured?.thumbnail || DEFAULT_HERO;

  return (
    <>
      <Helmet>
        <title>Case Studies | AppZ Makers</title>
        <meta
          name="description"
          content="Explore real client projects delivered by AppZ Makers across industries and technologies."
        />
      </Helmet>

      <section className="relative overflow-hidden bg-primary-900 py-20 md:py-28">
        <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950/95 via-primary-900/85 to-primary-800/70" />
        <div className="container-custom relative z-10 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-300">Case Studies</p>
          <h1 className="mt-3 text-4xl font-extrabold text-white md:text-5xl">
            {featured?.title || 'Projects that deliver measurable outcomes'}
          </h1>
          <p className="mt-4 text-lg text-white/75">
            {featured?.short_description ||
              'Browse published case studies managed from the admin dashboard.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {featured?.slug && (
              <Link to={`/case-studies/${featured.slug}`} className="btn-accent">
                Read Featured Case Study <FaArrowRight className="text-xs" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-ghost-light"
            >
              Explore All
            </button>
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
                    <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={cs.thumbnail || cs.hero_image || DEFAULT_HERO}
                        alt={cs.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <div className="mb-2 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-wide text-primary-600">
                        {cs.industry && <span className="rounded-full bg-primary-50 px-2.5 py-1">{cs.industry}</span>}
                        {cs.service && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{cs.service}</span>}
                      </div>
                      <h3 className="text-lg font-bold text-primary-900 line-clamp-2">{cs.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                        {cs.short_description || cs.outcome || cs.challenge}
                      </p>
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
