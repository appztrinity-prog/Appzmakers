import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCheck, FaMagnifyingGlass } from 'react-icons/fa6';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import DynamicIcon from '../components/ui/DynamicIcon';
import ConsultationCTA from '../components/services/ConsultationCTA';
import FAQ from '../components/services/FAQ';
import { mapServiceToExplorer } from '../utils/serviceMappers';
import { resolveMediaUrl } from '../utils/mediaUrl';
import { DEFAULT_HERO } from '../utils/defaultImages';
import FormattedText from '../components/ui/FormattedText';
import { homeApi } from '../api/services';
import { normalizePublicSettings } from '../api/mappers';

function ServiceCard({ service }) {
  const image = resolveMediaUrl(service.image) || service.image || DEFAULT_HERO;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[#E8EEF8] bg-white shadow-lg shadow-primary-900/5 transition-shadow hover:shadow-xl"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={image}
          alt={service.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c2e8a]/70 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 text-primary-700 shadow">
          <DynamicIcon name={service.icon} className="text-sm" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-extrabold text-primary-900">{service.title}</h3>
        <FormattedText
          as="p"
          variant="short"
          className="mt-2 line-clamp-3 flex-1 text-sm text-muted"
          text={service.description}
        />

        {service.keyBenefits?.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {service.keyBenefits.slice(0, 3).map((benefit) => (
              <li key={benefit} className="flex items-start gap-2 text-xs text-slate-600">
                <FaCheck className="mt-0.5 shrink-0 text-accent-500" />
                <span className="line-clamp-1">{benefit}</span>
              </li>
            ))}
          </ul>
        )}

        <Link
          to={`/services/${service.slug}`}
          className="btn-primary mt-5 w-full justify-center !py-2.5 text-sm"
        >
          View Service Details <FaArrowRight className="text-xs" />
        </Link>
      </div>
    </motion.article>
  );
}

function CategorySection({ category, services = [] }) {
  const items = (services || []).filter((svc) => svc.slug);
  if (!items.length) return null;

  return (
    <section id={`category-${category.slug}`} className="scroll-mt-28">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
            <DynamicIcon name={category.icon || 'FaCode'} className="text-lg" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent-500">Category</p>
            <h2 className="text-2xl font-extrabold text-primary-900 sm:text-3xl">{category.name}</h2>
            {category.description && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                {category.description}
              </p>
            )}
          </div>
        </div>
        <p className="text-sm font-semibold text-slate-500">
          {items.length} service{items.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((service) => (
          <ServiceCard key={service.slug} service={service} />
        ))}
      </div>
    </section>
  );
}

function matchesSearch(service, query) {
  if (!query) return true;
  const haystack = [
    service.title,
    service.description,
    service.shortDescription,
    service.short_description,
    ...(service.keyBenefits || []),
    ...(service.technologies || []).map((t) => (typeof t === 'string' ? t : t?.name)),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategorySlug = searchParams.get('category') || '';
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const gridRef = useRef(null);
  const sectionRefs = useRef({});

  const { data: catalogData, isLoading: catalogLoading } = useQuery({
    queryKey: ['service-categories-catalog'],
    queryFn: () => publicApi.getServiceCategories(),
  });

  const { data: settingsRes } = useQuery({
    queryKey: ['public-settings'],
    queryFn: homeApi.getSettings,
  });
  const settings = normalizePublicSettings(settingsRes);
  const heroBannerSrc = resolveMediaUrl(settings?.pageBanners?.services);

  const { data: faqsData } = useQuery({
    queryKey: ['faqs', 'services'],
    queryFn: () => publicApi.getFaqs({ section: 'services', limit: 20 }),
  });

  const catalog = catalogData?.data || {};
  const faqItems = faqsData?.data || [];
  const allCategories = catalog.categories || [];
  const searchQuery = search.trim().toLowerCase();

  const { categories, uncategorized, allServices } = useMemo(() => {
    const cats = (catalog.categories || []).map((cat) => ({
      ...cat,
      services: (cat.services || [])
        .map((svc) => mapServiceToExplorer(svc))
        .filter((svc) => svc.slug),
    }));

    const uncat = (catalog.uncategorized || [])
      .map((svc) => mapServiceToExplorer(svc))
      .filter((svc) => svc.slug);

    const all = [...cats.flatMap((c) => c.services), ...uncat];

    return {
      categories: cats,
      uncategorized: uncat,
      allServices: all,
    };
  }, [catalog]);

  const filteredCategories = useMemo(() => {
    const base = activeCategorySlug
      ? categories.filter((c) => c.slug === activeCategorySlug)
      : categories;

    return base
      .map((cat) => ({
        ...cat,
        services: (cat.services || []).filter((svc) => matchesSearch(svc, searchQuery)),
      }))
      .filter((cat) => cat.services.length > 0);
  }, [categories, activeCategorySlug, searchQuery]);

  const filteredUncategorized = useMemo(() => {
    if (activeCategorySlug && activeCategorySlug !== 'other') return [];
    return uncategorized.filter((svc) => matchesSearch(svc, searchQuery));
  }, [uncategorized, activeCategorySlug, searchQuery]);

  const filteredCount =
    filteredCategories.reduce((sum, cat) => sum + cat.services.length, 0) +
    filteredUncategorized.length;

  useEffect(() => {
    if (!activeCategorySlug || searchQuery) return;
    const el =
      sectionRefs.current[activeCategorySlug] ||
      document.getElementById(`category-${activeCategorySlug}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeCategorySlug, searchQuery, filteredCategories]);

  const syncParams = (nextCategory, nextSearch) => {
    const params = {};
    if (nextCategory) params.category = nextCategory;
    if (nextSearch?.trim()) params.q = nextSearch.trim();
    setSearchParams(params);
  };

  const setCategoryFilter = (slug) => {
    syncParams(slug, search);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    syncParams(activeCategorySlug, value);
  };

  const clearFilters = () => {
    setSearch('');
    setSearchParams({});
  };

  if (catalogLoading) return <PageLoader />;

  const totalServices = allServices.length;
  const hasActiveFilters = Boolean(activeCategorySlug || searchQuery);

  return (
    <>
      <Helmet>
        <title>Our Services | AppZ Makers</title>
        <meta
          name="description"
          content="Explore AppZ Makers service categories — web, mobile, cloud, design, and IT consulting — each with dedicated solutions and detail pages."
        />
      </Helmet>

      <section className="relative flex w-full items-center overflow-hidden bg-[#0c2e8a] lg:h-[450px]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='20' viewBox='0 0 40 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10L10 0l10 10 10-10 10 10M0 20l10-10 10 10 10-10 10 10' stroke='%23FFFFFF' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundSize: '40px 20px',
          }}
        />
        <div className="pointer-events-none absolute top-1/2 left-[25%] h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#50d8af] opacity-[0.05] blur-[80px]" />

        <div className="container-custom relative z-10 grid h-full w-full items-center py-16 lg:grid-cols-2 lg:py-0">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full lg:pr-10"
          >
            <nav className="mb-6 flex items-center gap-2 text-sm font-medium">
              <Link to="/" className="text-[#50d8af] transition-colors hover:brightness-110">
                Home
              </Link>
              <span className="text-[#D8E5F2]/50">{'>'}</span>
              <span className="text-[#FFFFFF]">Services</span>
            </nav>

            <div className="mb-6 inline-block rounded-full border border-[#50d8af] px-4 py-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#50d8af]">
                Our Services
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-[#FFFFFF] sm:text-5xl lg:text-6xl">
              Services built for every stage of your{' '}
              <span className="text-[#50d8af]">digital journey</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#D8E5F2]">
              Browse by category, then open any service for capabilities, technologies, process, and
              case studies — each with its own dedicated page.
            </p>
          </motion.div>
        </div>

        <div className="absolute top-0 right-0 z-0 hidden h-full w-[55%] overflow-visible lg:block">
          <div
            className="absolute inset-0 z-10 bg-[#50d8af]"
            style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0 100%)' }}
          />
          <div
            className="absolute inset-0 z-10 bg-[#0c2e8a]"
            style={{ clipPath: 'polygon(20% 0, 100% 0, 100% 100%, 5% 100%)' }}
          />
          <div
            className="absolute inset-0 z-20 bg-[#0c2e8a]"
            style={{ clipPath: 'polygon(25% 0, 100% 0, 100% 100%, 10% 100%)' }}
          >
            {heroBannerSrc ? (
              <img
                src={heroBannerSrc}
                alt="AppZ Makers Services"
                className="h-full w-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-[#0c2e8a]/20 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#0c2e8a]/50" />
          </div>
        </div>
      </section>

      <section ref={gridRef} className="section-padding bg-canvas">
        <div className="container-custom">
          <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
            <div className="relative min-w-0 flex-1 lg:max-w-sm">
              <FaMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
              <input
                type="search"
                className="input-field !pl-9"
                placeholder="Search services…"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                aria-label="Search services"
              />
            </div>
            <select
              className="input-field w-full lg:w-56"
              value={activeCategorySlug}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {allCategories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
              {uncategorized.length > 0 && <option value="other">More Services</option>}
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="btn-outline w-full !px-4 !py-3 text-sm lg:w-auto"
              >
                Clear filters
              </button>
            )}
            <p className="text-sm font-medium text-slate-500 lg:ml-auto">
              {filteredCount} of {totalServices} service{totalServices === 1 ? '' : 's'}
            </p>
          </div>

          {allCategories.length > 1 && (
            <div className="mb-10 flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setCategoryFilter('')}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  !activeCategorySlug
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                All
              </button>
              {allCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setCategoryFilter(cat.slug)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    activeCategorySlug === cat.slug
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-16">
            {totalServices === 0 ? (
              <p className="py-16 text-center text-slate-500">No services published yet.</p>
            ) : filteredCount === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
                <h2 className="text-xl font-bold text-primary-900">No matching services</h2>
                <p className="mt-2 text-slate-500">
                  Try a different search term or clear your filters.
                </p>
                <button type="button" onClick={clearFilters} className="btn-primary mt-6 !px-5 !py-2.5 text-sm">
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                {filteredCategories.map((category) => (
                  <div
                    key={category.slug}
                    ref={(node) => {
                      sectionRefs.current[category.slug] = node;
                    }}
                  >
                    <CategorySection category={category} services={category.services} />
                  </div>
                ))}

                {filteredUncategorized.length > 0 && (
                  <CategorySection
                    category={{
                      slug: 'other',
                      name: 'More Services',
                      description: 'Additional offerings available across our delivery teams.',
                      icon: 'FaLayerGroup',
                    }}
                    services={filteredUncategorized}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <ConsultationCTA />
      {faqItems.length > 0 && <FAQ items={faqItems} />}
    </>
  );
}
