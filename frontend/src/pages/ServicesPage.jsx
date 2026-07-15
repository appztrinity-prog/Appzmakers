import { useMemo, useState } from 'react';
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
import { serviceExplorerItems, technologyBadges, industries, whyChoose, servicesFaqs } from '../data/servicesPageData';

function mergeWithApi(apiServices = []) {
  if (!apiServices.length) return serviceExplorerItems;
  return serviceExplorerItems.map((local) => {
    const api = apiServices.find((s) => s.slug?.includes(local.id) || s.title?.toLowerCase().includes(local.title.toLowerCase().split(' ')[0]));
    return api ? { ...local, title: api.title || local.title, description: api.short_description || local.description } : local;
  });
}

export default function ServicesPage() {
  const [activeServiceId, setActiveServiceId] = useState(serviceExplorerItems[0].id);
  const { data, isLoading } = useQuery({
    queryKey: ['services-explorer'],
    queryFn: () => publicApi.getServices({ limit: 50 }),
  });

  const services = useMemo(() => mergeWithApi(data?.data), [data]);
  const activeService = useMemo(
    () => services.find((s) => s.id === activeServiceId) || services[0],
    [services, activeServiceId],
  );
  const relatedItems = useMemo(
    () => services.filter((s) => activeService?.related?.includes(s.id)),
    [services, activeService],
  );

  const handleSelect = (id) => {
    setActiveServiceId(id);
  };

  if (isLoading) return <PageLoader />;

  return (
    <>
      <section className="section-padding bg-canvas pt-28 md:pt-32">
        <div className="container-custom grid gap-8 lg:grid-cols-[320px_1fr]">
          <ServiceSidebar items={services} activeId={activeService?.id} onChange={handleSelect} />
          <ServiceContent activeService={activeService} relatedItems={relatedItems} onSelectRelated={handleSelect} />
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

      <TechnologyGrid items={technologyBadges} />
      <IndustryGrid items={industries} />
      <ConsultationCTA />
      <FAQ items={servicesFaqs} />
    </>
  );
}
