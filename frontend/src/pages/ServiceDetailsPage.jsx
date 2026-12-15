import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { publicApi } from '../api/services';
import { mapServiceToDetails, mapServiceToExplorer } from '../utils/serviceMappers';
import { collectServiceTechnologies } from '../utils/technologyResolver';
import { PageLoader } from '../components/ui/Skeleton';
import {
  ServiceDetailsHero,
  ServiceDetailsOverview,
  ServiceDetailsFeatures,
  ServiceDetailsTechnologies,
  ServiceDetailsProcess,
  ServiceDetailsIndustries,
  ServiceDetailsWhyChooseUs,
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

  const { data: testimonialsData } = useQuery({
    queryKey: ['public-testimonials'],
    queryFn: () => publicApi.getTestimonials({ limit: 20 }),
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

  const technologyItems = useMemo(() => {
    const primary = data?.data ? mapServiceToExplorer(data.data) : null;
    return collectServiceTechnologies(primary ? [primary] : []);
  }, [data]);

  if (isLoading) return <PageLoader />;

  if (!service) {
    return (
      <section className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6 py-28 text-center">
        <Helmet>
          <title>Service Not Found | AppZ Makers</title>
        </Helmet>
        <h1 className="text-3xl font-extrabold text-[#0c2e8a]">Service not found</h1>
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
      <ServiceDetailsFeatures features={service.features} />
      <ServiceDetailsTechnologies items={technologyItems} />
      <ServiceDetailsProcess process={service.process} />
      <ServiceDetailsIndustries industries={service.industries} />
      <ServiceDetailsWhyChooseUs items={service.whyChooseUs} />
      <ServiceDetailsTestimonials testimonials={liveTestimonials} />
      <ServiceDetailsCTA cta={service.cta} />
    </>
  );
}
