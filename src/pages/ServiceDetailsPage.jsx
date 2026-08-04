import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { getServiceDetailsBySlug } from '../data/serviceDetailsData';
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

/**
 * Dynamic Service Details / Portfolio showcase.
 * Data today: mock JSON via getServiceDetailsBySlug(slug).
 * Future: replace with API GET /services/:slug/details (Admin CMS managed sections).
 */
export default function ServiceDetailsPage() {
  const { slug } = useParams();
  const service = useMemo(() => getServiceDetailsBySlug(slug), [slug]);

  if (!service) {
    return (
      <section className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6 py-28 text-center">
        <Helmet>
          <title>Service Not Found | AppZ Makers</title>
        </Helmet>
        <h1 className="text-3xl font-extrabold text-[#0A1F44]">Service not found</h1>
        <p className="mt-3 max-w-md text-slate-500">
          We couldn&apos;t find a portfolio page for this service. Explore our services or return home.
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
        <title>{service.name} | AppZ Makers</title>
        <meta name="description" content={service.hero?.description} />
      </Helmet>

      <ServiceDetailsHero hero={service.hero} serviceName={service.name} />
      <ServiceDetailsOverview overview={service.overview} />
      <ServiceDetailsStats stats={service.stats} />
      <ServiceDetailsCoreServices
        items={service.coreServices}
        portfolioPath={`/services/${service.slug}`}
      />
      <ServiceDetailsTechnologies />
      <ServiceDetailsProcess process={service.process} />
      <ServiceDetailsIndustries industries={service.industries} />
      <ServiceDetailsCaseStudies caseStudies={service.caseStudies} />
      <ServiceDetailsTestimonials testimonials={service.testimonials} />
      <ServiceDetailsCTA cta={service.cta} />
    </>
  );
}
