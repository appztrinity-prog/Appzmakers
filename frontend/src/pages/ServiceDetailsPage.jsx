import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { publicApi } from '../api/services';
import { mapServiceToDetails, mapServiceToExplorer } from '../utils/serviceMappers';
import { mapCaseStudyToPublic } from '../utils/caseStudyMappers';
import { collectServiceTechnologies } from '../utils/technologyResolver';
import { PageLoader } from '../components/ui/Skeleton';
import {
  ServiceDetailsHero,
  ServiceDetailsOverview,
  ServiceDetailsStats,
  ServiceDetailsCoreServices,
  ServiceDetailsTechnologies,
  ServiceDetailsProcess,
  ServiceDetailsIndustries,
  ServiceDetailsCaseStudies,
  ServiceDetailsTestimonials,
  ServiceDetailsCTA,
} from '../components/serviceDetails';

export default function ServiceDetailsPage() {
  const { slug } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ['service-details', slug],
    queryFn: () => publicApi.getService(slug),
    enabled: !!slug,
  });

  const { data: allServicesData } = useQuery({
    queryKey: ['services-explorer'],
    queryFn: () => publicApi.getServices({ limit: 50, status: 'active' }),
  });

  const { data: testimonialsData } = useQuery({
    queryKey: ['public-testimonials'],
    queryFn: () => publicApi.getTestimonials({ limit: 20 }),
  });

  const { data: caseStudiesData } = useQuery({
    queryKey: ['case-studies', 'service-details', slug],
    queryFn: () => publicApi.getCaseStudies({ limit: 12, status: 'published' }),
  });

  const service = useMemo(() => mapServiceToDetails(data?.data), [data]);

  const liveTestimonials = useMemo(() => {
    const live = testimonialsData?.data || [];
    if (!live.length) return [];
    const sid = data?.data?.id;
    const matched = sid
      ? live.filter(
          (t) =>
            t.serviceId === sid ||
            t.service?.id === sid ||
            t.service?.slug === slug
        )
      : [];
    return matched.length ? matched : live;
  }, [testimonialsData, data, slug]);

  const caseStudies = useMemo(() => {
    const list = (caseStudiesData?.data || []).map(mapCaseStudyToPublic).filter(Boolean);
    const sid = data?.data?.id;
    const title = data?.data?.title;
    const matched = list.filter((cs) => {
      const serviceField = cs.service;
      return (
        (sid && (cs.serviceId === sid || cs.service?.id === sid)) ||
        (slug && (cs.service_slug === slug || serviceField === slug)) ||
        (title && String(serviceField).toLowerCase() === String(title).toLowerCase())
      );
    });
    return (matched.length ? matched : list).slice(0, 3).map((cs) => ({
      slug: cs.slug,
      name: cs.title,
      image: cs.thumbnail || cs.hero_image,
      industry: cs.industry,
      stack: cs.technologies || [],
      challenge: cs.challenge,
      solution: cs.solution,
      outcome: cs.outcome,
    }));
  }, [caseStudiesData, data, slug]);

  const technologyItems = useMemo(() => {
    const primary = data?.data ? mapServiceToExplorer(data.data) : null;
    const all = (allServicesData?.data || []).map((s) => mapServiceToExplorer(s));

    const relatedKeys = primary?.related || [];
    const related = relatedKeys.length
      ? all.filter(
          (s) =>
            relatedKeys.includes(s.id) ||
            relatedKeys.includes(s.slug) ||
            relatedKeys.some((r) => s.slug?.includes(String(r)))
        )
      : [];

    return collectServiceTechnologies([primary, ...related].filter(Boolean));
  }, [data, allServicesData]);

  if (isLoading) return <PageLoader />;

  if (!service) {
    return (
      <section className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6 py-28 text-center">
        <Helmet>
          <title>Service Not Found | AppZ Makers</title>
        </Helmet>
        <h1 className="text-3xl font-extrabold text-[#0A1F44]">Service not found</h1>
        <p className="mt-3 max-w-md text-slate-500">
          We couldn&apos;t find a detail page for this service. Browse our catalog or return home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/services" className="btn-primary">
            View All Services
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Go Home
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`${service.name} | AppZ Makers`}</title>
        <meta name="description" content={service.hero?.description || ''} />
      </Helmet>

      {service.category?.name && (
        <div className="border-b border-[#E8EEF8] bg-white pt-24 md:pt-28">
          <div className="container-custom py-3 text-sm text-slate-500">
            <Link to="/services" className="hover:text-primary-600">
              Services
            </Link>
            <span className="mx-2">/</span>
            <Link
              to={`/services?category=${service.category.slug}`}
              className="hover:text-primary-600"
            >
              {service.category.name}
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-primary-900">{service.name}</span>
          </div>
        </div>
      )}

      <ServiceDetailsHero
        hero={service.hero}
        serviceName={service.name}
        compactTop={Boolean(service.category?.name)}
      />
      <ServiceDetailsOverview overview={service.overview} />
      <ServiceDetailsStats stats={service.stats} />
      <ServiceDetailsCoreServices
        items={service.coreServices}
        currentSlug={service.slug}
        services={(allServicesData?.data || []).map((s) => mapServiceToExplorer(s))}
      />
      <ServiceDetailsTechnologies items={technologyItems} />
      <ServiceDetailsProcess process={service.process} />
      <ServiceDetailsIndustries industries={service.industries} />
      <ServiceDetailsCaseStudies caseStudies={caseStudies} />
      <ServiceDetailsTestimonials testimonials={liveTestimonials} />
      <ServiceDetailsCTA cta={service.cta} />
    </>
  );
}
