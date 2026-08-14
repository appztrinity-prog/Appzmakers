import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/services';
import { megaMenuCategories as fallbackCategories } from '../data/megaMenuData';

/** Max service categories shown in the Services mega menu left column */
export const MEGA_MENU_SERVICE_LIMIT = 8;
const FEATURED_LIMIT = 5;
const BUSINESS_LIMIT = 5;

const toList = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((v) => {
        if (v == null) return '';
        if (typeof v === 'string') return v.trim();
        if (typeof v === 'object') return String(v.title || v.name || v.label || '').trim();
        return String(v).trim();
      })
      .filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

/**
 * Map a backend Service record into the mega-menu category shape.
 */
export function mapServiceToMegaCategory(service) {
  if (!service) return null;

  const slug = service.slug || String(service.id);
  const features = toList(service.features);
  const technologies = toList(service.technologies);
  const keyBenefits = toList(service.keyBenefits || service.key_benefits);
  const idealFor = toList(service.idealFor || service.ideal_for);
  const businessBenefits = toList(service.businessBenefits || service.business_benefits);

  const featuredSource = features.length
    ? features
    : technologies.length
      ? technologies
      : keyBenefits;

  const businessSource = businessBenefits.length
    ? businessBenefits
    : idealFor.length
      ? idealFor
      : keyBenefits;

  return {
    id: slug,
    label: service.title || 'Service',
    description:
      service.shortDescription ||
      service.short_description ||
      (service.description ? String(service.description).slice(0, 160) : '') ||
      'Explore this service offering from AppZ Makers.',
    icon: service.icon || 'FaCode',
    portfolioPath: `/services/${slug}`,
    featuredServices: featuredSource.slice(0, FEATURED_LIMIT).map((title, idx) => ({
      title,
      desc: technologies[idx]
        ? `Built with ${technologies[idx]} and modern delivery practices.`
        : 'Delivered with enterprise-grade engineering standards.',
      slug: `${slug}-${idx}`,
    })),
    businessSolutions: businessSource.slice(0, BUSINESS_LIMIT).map((title) => ({
      title,
      desc: 'Practical outcomes tailored to your business goals.',
    })),
  };
}

export function buildServicesMegaMenu(apiServices = []) {
  const active = (apiServices || [])
    .filter((s) => !s.status || s.status === 'active')
    .slice()
    .sort(
      (a, b) =>
        (a.displayOrder ?? a.display_order ?? 0) -
        (b.displayOrder ?? b.display_order ?? 0)
    );

  if (!active.length) {
    return {
      categories: fallbackCategories,
      total: fallbackCategories.length,
      hasMore: false,
      source: 'fallback',
    };
  }

  const mapped = active.map(mapServiceToMegaCategory).filter(Boolean);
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
    queryKey: ['services-mega-menu'],
    queryFn: () => publicApi.getServices({ limit: 50, status: 'active' }),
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
