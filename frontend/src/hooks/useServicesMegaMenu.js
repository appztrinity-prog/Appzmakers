import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/services';

/** Max main categories shown in the Services mega menu */
export const MEGA_MENU_SERVICE_LIMIT = 12;
const SERVICE_LINK_LIMIT = 8;

const CATEGORY_ICON_MAP = {
  globe: 'FaGlobe',
  smartphone: 'FaMobileAlt',
  mobile: 'FaMobileAlt',
  cloud: 'FaCloud',
  palette: 'FaPaintBrush',
  design: 'FaPaintBrush',
  briefcase: 'FaLandmark',
};

/**
 * Map a main category + its services into the mega-menu shape.
 */
export function mapCategoryToMegaMenu(category) {
  if (!category) return null;

  const slug = category.slug || String(category.id);
  const rawIcon = String(category.icon || '').trim();
  const icon =
    CATEGORY_ICON_MAP[rawIcon.toLowerCase()] ||
    (rawIcon.startsWith('Fa') ? rawIcon : 'FaCode');
  const services = (category.services || [])
    .slice()
    .sort(
      (a, b) =>
        (a.displayOrder ?? a.display_order ?? 0) - (b.displayOrder ?? b.display_order ?? 0)
    );

  const serviceLinks = services.slice(0, SERVICE_LINK_LIMIT).map((service) => {
    const serviceSlug = service.slug || String(service.id);
    return {
      title: service.title || 'Service',
      slug: serviceSlug,
      href: `/services/${serviceSlug}`,
    };
  });

  return {
    id: slug,
    label: category.name || 'Category',
    description:
      category.description ||
      'Explore our specialized services for modern digital businesses.',
    icon,
    catalogPath: `/services?category=${slug}`,
    serviceLinks,
    totalServices: services.length,
  };
}

export function buildServicesMegaMenu(catalog) {
  const categories = catalog?.categories || [];
  const uncategorized = catalog?.uncategorized || [];

  const mapped = categories.map(mapCategoryToMegaMenu).filter(Boolean);

  if (!mapped.length && uncategorized.length) {
    mapped.push({
      id: 'more-services',
      label: 'Our Services',
      description: 'Browse all available service offerings.',
      icon: 'FaLayerGroup',
      catalogPath: '/services',
      serviceLinks: uncategorized.slice(0, SERVICE_LINK_LIMIT).map((service) => ({
        title: service.title || 'Service',
        slug: service.slug,
        href: `/services/${service.slug}`,
      })),
      totalServices: uncategorized.length,
    });
  }

  const hasMore = mapped.length > MEGA_MENU_SERVICE_LIMIT;

  return {
    categories: mapped.slice(0, MEGA_MENU_SERVICE_LIMIT),
    total: mapped.length,
    hasMore,
    source: 'api',
  };
}

export function useServicesMegaMenu() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['service-categories-catalog'],
    queryFn: () => publicApi.getServiceCategories(),
    staleTime: 5 * 60 * 1000,
  });

  return useMemo(() => {
    const built = buildServicesMegaMenu(data?.data);
    return {
      ...built,
      isLoading,
      isError,
    };
  }, [data, isLoading, isError]);
}
