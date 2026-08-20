import { useMemo, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import ServiceSidebar from '../components/services/ServiceSidebar';
import ServiceContent from '../components/services/ServiceContent';
import TechnologyGrid from '../components/services/TechnologyGrid';
import ConsultationCTA from '../components/services/ConsultationCTA';
import FAQ from '../components/services/FAQ';
import { mapServiceToExplorer } from '../utils/serviceMappers';
import { collectServiceTechnologies } from '../utils/technologyResolver';
import { resolveMediaUrl } from '../utils/mediaUrl';

function buildServices(apiServices = []) {
  return (apiServices || [])
    .filter((s) => !s.status || s.status === 'active')
    .slice()
    .sort((a, b) => (a.displayOrder ?? a.display_order ?? 0) - (b.displayOrder ?? b.display_order ?? 0))
    .map((api) => mapServiceToExplorer(api));
}

export default function ServicesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['services-explorer'],
    queryFn: () => publicApi.getServices({ limit: 50, status: 'active' }),
  });

  const { data: faqsData } = useQuery({
    queryKey: ['faqs', 'services'],
    queryFn: () => publicApi.getFaqs({ section: 'services', limit: 20 }),
  });
  const faqItems = faqsData?.data || [];

  const services = useMemo(() => buildServices(data?.data), [data]);
  const [activeServiceId, setActiveServiceId] = useState(null);

  useEffect(() => {
    if (!activeServiceId && services[0]?.id) {
      setActiveServiceId(services[0].id);
    }
  }, [services, activeServiceId]);

  const activeService = useMemo(
    () => services.find((s) => s.id === activeServiceId) || services[0],
    [services, activeServiceId],
  );

  const relatedItems = useMemo(() => {
    const relatedKeys = activeService?.related || [];
    if (!relatedKeys.length) return [];
    return services.filter(
      (s) =>
        relatedKeys.includes(s.id) ||
        relatedKeys.includes(s.slug) ||
        relatedKeys.some((r) => s.slug?.includes(String(r)))
    );
  }, [services, activeService]);

  const technologyItems = useMemo(() => {
    const fromAdmin = collectServiceTechnologies(
      [activeService, ...relatedItems].filter(Boolean)
    );
    return fromAdmin.map((item) => item.name);
  }, [activeService, relatedItems]);

  const handleSelect = (id) => setActiveServiceId(id);

  if (isLoading) return <PageLoader />;

  const contentService = activeService
    ? {
        ...activeService,
        image: resolveMediaUrl(activeService.image) || activeService.image,
        businessBenefits: Array.isArray(activeService.businessBenefits)
          ? activeService.businessBenefits
          : [],
      }
    : null;

  return (
    <>
      <section className="section-padding bg-canvas pt-28 md:pt-32">
        <div className="container-custom grid gap-8 lg:grid-cols-[320px_1fr]">
          {services.length === 0 ? (
            <p className="py-16 text-center text-slate-500 lg:col-span-2">
              No services published yet.
            </p>
          ) : (
            <>
              <ServiceSidebar items={services} activeId={contentService?.id} onChange={handleSelect} />
              <ServiceContent activeService={contentService} relatedItems={relatedItems} onSelectRelated={handleSelect} />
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
