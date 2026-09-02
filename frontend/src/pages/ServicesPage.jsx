import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCheck } from 'react-icons/fa6';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import DynamicIcon from '../components/ui/DynamicIcon';
import TechnologyGrid from '../components/services/TechnologyGrid';
import ConsultationCTA from '../components/services/ConsultationCTA';
import FAQ from '../components/services/FAQ';
import { mapServiceToExplorer } from '../utils/serviceMappers';
import { collectServiceTechnologies } from '../utils/technologyResolver';
import { resolveMediaUrl } from '../utils/mediaUrl';
import { DEFAULT_HERO } from '../utils/defaultImages';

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
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1F44]/70 via-transparent to-transparent" />
        <span className="absolute bottom-3 left-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 text-primary-700 shadow">
          <DynamicIcon name={service.icon} className="text-sm" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-extrabold text-primary-900">{service.title}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
          {service.description}
        </p>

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

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategorySlug = searchParams.get('category') || '';
  const sectionRefs = useRef({});

  const { data: catalogData, isLoading: catalogLoading } = useQuery({
    queryKey: ['service-categories-catalog'],
    queryFn: () => publicApi.getServiceCategories(),
  });

  const { data: faqsData } = useQuery({
    queryKey: ['faqs', 'services'],
    queryFn: () => publicApi.getFaqs({ section: 'services', limit: 20 }),
  });

  const catalog = catalogData?.data || {};
  const faqItems = faqsData?.data || [];

  const allCategories = catalog.categories || [];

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

  const visibleCategories = useMemo(() => {
    if (!activeCategorySlug) {
      return categories.filter((c) => c.services.length > 0);
    }
    return categories.filter((c) => c.slug === activeCategorySlug);
  }, [categories, activeCategorySlug]);

  const technologyItems = useMemo(
    () => collectServiceTechnologies(allServices).map((item) => item.name),
    [allServices]
  );

  useEffect(() => {
    if (!activeCategorySlug) return;
    const el = sectionRefs.current[activeCategorySlug] || document.getElementById(`category-${activeCategorySlug}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeCategorySlug, visibleCategories]);

  const setCategoryFilter = (slug) => {
    if (!slug) {
      setSearchParams({});
      return;
    }
    setSearchParams({ category: slug });
  };

  if (catalogLoading) return <PageLoader />;

  const totalServices = allServices.length;

  return (
    <>
      <Helmet>
        <title>Our Services | AppZ Makers</title>
        <meta
          name="description"
          content="Explore AppZ Makers service categories — web, mobile, cloud, design, and IT consulting — each with dedicated solutions and detail pages."
        />
      </Helmet>

      <section className="relative overflow-hidden bg-[#0A1F44] pt-28 text-white md:pt-32">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.12),transparent_45%)]" />
        <div className="container-custom relative section-padding !pb-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-400">What We Do</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">
            Services built for every stage of your digital journey
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Browse by category, then open any service for capabilities, technologies, process, and case
            studies — each with its own dedicated page.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 font-semibold">
              {allCategories.length} categories
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 font-semibold">
              {totalServices} services
            </span>
          </div>
        </div>
      </section>

      {allCategories.length > 1 && (
        <section className="sticky top-[var(--navbar-height,72px)] z-20 border-b border-[#E8EEF8] bg-white/95 backdrop-blur">
          <div className="container-custom flex gap-2 overflow-x-auto py-3">
            <button
              type="button"
              onClick={() => setCategoryFilter('')}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                !activeCategorySlug
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {allCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setCategoryFilter(cat.slug)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  activeCategorySlug === cat.slug
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="section-padding bg-canvas">
        <div className="container-custom space-y-16">
          {totalServices === 0 ? (
            <p className="py-16 text-center text-slate-500">No services published yet.</p>
          ) : (
            <>
              {visibleCategories.map((category) => (
                <div
                  key={category.slug}
                  ref={(node) => {
                    sectionRefs.current[category.slug] = node;
                  }}
                >
                  <CategorySection category={category} services={category.services} />
                </div>
              ))}

              {visibleCategories.length === 0 && activeCategorySlug && (
                <p className="py-16 text-center text-slate-500">
                  No services in this category yet.
                </p>
              )}

              {(!activeCategorySlug || activeCategorySlug === 'other') && uncategorized.length > 0 && (
                <CategorySection
                  category={{
                    slug: 'other',
                    name: 'More Services',
                    description: 'Additional offerings available across our delivery teams.',
                    icon: 'FaLayerGroup',
                  }}
                  services={uncategorized}
                />
              )}
            </>
          )}
        </div>
      </section>

      {technologyItems.length > 0 && <TechnologyGrid items={technologyItems} />}
      <ConsultationCTA />
      {faqItems.length > 0 && <FAQ items={faqItems} />}
    </>
  );
}
