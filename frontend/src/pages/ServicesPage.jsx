import { useMemo, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { publicApi } from '../api/services';
import { PageLoader } from '../components/ui/Skeleton';
import ServiceSidebar from '../components/services/ServiceSidebar';
import ServiceContent from '../components/services/ServiceContent';
import TechnologyGrid from '../components/services/TechnologyGrid';
import IndustryGrid from '../components/services/IndustryGrid';
import ConsultationCTA from '../components/services/ConsultationCTA';
import FAQ from '../components/services/FAQ';
import { serviceExplorerItems, industries, whyChoose, servicesFaqs } from '../data/servicesPageData';
import { mapServiceToExplorer } from '../utils/serviceMappers';
import { collectServiceTechnologies } from '../utils/technologyResolver';
import { resolveMediaUrl } from '../utils/mediaUrl';

function buildServices(apiServices = []) {
  const activeApi = (apiServices || []).filter(
    (s) => !s.status || s.status === 'active'
  );

  if (!activeApi.length) return serviceExplorerItems;

  // Prefer API as source of truth; enrich with static defaults when slug matches.
  return activeApi
    .slice()
    .sort((a, b) => (a.displayOrder ?? a.display_order ?? 0) - (b.displayOrder ?? b.display_order ?? 0))
    .map((api) => {
      const local = serviceExplorerItems.find(
        (item) =>
          item.slug === api.slug ||
          api.slug?.includes(item.id) ||
          api.title?.toLowerCase().includes(String(item.title).toLowerCase().split(' ')[0])
      );
      return mapServiceToExplorer(api, local || {});
    });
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
  const faqItems = faqsData?.data?.length ? faqsData.data : servicesFaqs;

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
          <ServiceSidebar items={services} activeId={contentService?.id} onChange={handleSelect} />
          <ServiceContent activeService={contentService} relatedItems={relatedItems} onSelectRelated={handleSelect} />
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container-custom">
          <h2 className="section-title text-center">Why Choose AppZ Makers</h2>
          <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {whyChoose.map((item) => (
              <motion.div key={item} whileHover={{ y: -4 }} className="rounded-2xl border border-[#E8EEF8] bg-canvas p-5 text-center font-bold text-primary-900 shadow-sm">
                {item}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {technologyItems.length > 0 && <TechnologyGrid items={technologyItems} />}
      <IndustryGrid items={industries} />
      <ConsultationCTA />
      <FAQ items={faqItems} />
    </>
  );
}
