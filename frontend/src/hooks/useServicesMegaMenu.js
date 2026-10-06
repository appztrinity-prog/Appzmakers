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

function resolveIcon(rawIcon) {
  const value = String(rawIcon || '').trim();
  if (!value) return 'FaCode';
  return CATEGORY_ICON_MAP[value.toLowerCase()] || (value.startsWith('Fa') ? value : 'FaCode');
}

function sortByDisplayOrder(a, b) {
  return (
    (a.displayOrder ?? a.display_order ?? 0) - (b.displayOrder ?? b.display_order ?? 0)
  );
}

function mapServiceLink(service) {
  const slug = service.slug || String(service.id);
  return {
    title: service.title || 'Service',
    slug,
    href: `/services/${slug}`,
  };
}

/**
 * Map a main category + its services into the mega-menu shape.
 * Categories with zero active services are omitted by the caller.
 */
export function mapCategoryToMegaMenu(category) {
  if (!category) return null;

  const services = (category.services || []).slice().sort(sortByDisplayOrder);
  if (!services.length) return null;

  const slug = category.slug || String(category.id);

  return {
    id: slug,
    label: category.name || 'Category',
    description:
      category.description ||
      'Explore our specialized services for modern digital businesses.',
    icon: resolveIcon(category.icon),
    catalogPath: `/services?category=${slug}`,
    serviceLinks: services.slice(0, SERVICE_LINK_LIMIT).map(mapServiceLink),
    totalServices: services.length,
  };
}

function buildFromFlatServices(services = []) {
  const active = services
    .filter((s) => (s.status || 'active') === 'active')
    .slice()
    .sort(sortByDisplayOrder);

  if (!active.length) {
    return { categories: [], total: 0, hasMore: false, source: 'api' };
  }

  const byCategory = new Map();

  active.forEach((service) => {
    const cat = service.category || null;
    const key = cat?.slug || cat?.id || 'uncategorized';
    if (!byCategory.has(key)) {
      byCategory.set(key, {
        id: key === 'uncategorized' ? 'our-services' : String(key),
        label: cat?.name || 'Our Services',
        description:
          cat?.description ||
          'Browse services managed from the AppZ Makers admin dashboard.',
        icon: resolveIcon(cat?.icon),
        catalogPath:
          key === 'uncategorized' ? '/services' : `/services?category=${key}`,
        services: [],
      });
    }
    byCategory.get(key).services.push(service);
  });

  const mapped = [...byCategory.values()]
    .map((group) => ({
      id: group.id,
      label: group.label,
      description: group.description,
      icon: group.icon,
      catalogPath: group.catalogPath,
      serviceLinks: group.services.slice(0, SERVICE_LINK_LIMIT).map(mapServiceLink),
      totalServices: group.services.length,
    }))
    .slice(0, MEGA_MENU_SERVICE_LIMIT);

  return {
    categories: mapped,
    total: mapped.length,
    hasMore: byCategory.size > MEGA_MENU_SERVICE_LIMIT,
    source: 'api',
  };
}

export function buildServicesMegaMenu(catalog, flatServices = []) {
  const categories = catalog?.categories || [];
  const uncategorized = catalog?.uncategorized || [];

  const mapped = categories.map(mapCategoryToMegaMenu).filter(Boolean);

  if (uncategorized.length) {
    mapped.push({
      id: 'more-services',
      label: 'More Services',
      description: 'Additional service offerings from AppZ Makers.',
      icon: 'FaLayerGroup',
      catalogPath: '/services',
      serviceLinks: uncategorized.slice(0, SERVICE_LINK_LIMIT).map(mapServiceLink),
      totalServices: uncategorized.length,
    });
  }

  if (mapped.length) {
    return {
      categories: mapped.slice(0, MEGA_MENU_SERVICE_LIMIT),
      total: mapped.length,
      hasMore: mapped.length > MEGA_MENU_SERVICE_LIMIT,
      source: 'api',
    };
  }

  // Catalog empty / categories without services — fall back to flat active services list
  return buildFromFlatServices(flatServices);
}

export function useServicesMegaMenu() {
  const catalogQuery = useQuery({
    queryKey: ['service-categories-catalog'],
    queryFn: () => publicApi.getServiceCategories(),
    staleTime: 5 * 60 * 1000,
  });

  const servicesQuery = useQuery({
    queryKey: ['services-mega-menu-list'],
    queryFn: () => publicApi.getServices({ limit: 100, status: 'active' }),
    staleTime: 5 * 60 * 1000,
  });

  return useMemo(() => {
    const built = buildServicesMegaMenu(
      catalogQuery.data?.data,
      servicesQuery.data?.data || []
    );
    return {
      ...built,
      isLoading: catalogQuery.isLoading || servicesQuery.isLoading,
      isError: catalogQuery.isError && servicesQuery.isError,
    };
  }, [
    catalogQuery.data,
    catalogQuery.isLoading,
    catalogQuery.isError,
    servicesQuery.data,
    servicesQuery.isLoading,
    servicesQuery.isError,
  ]);
}
