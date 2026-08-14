import { resolveMediaUrl } from './mediaUrl';
import { DEFAULT_HERO } from './defaultImages';

const toList = (value) => {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

/**
 * Map backend Service record → public Services explorer card shape.
 */
export function mapServiceToExplorer(service, fallback = {}) {
  if (!service) return fallback;

  const features = toList(service.features);
  const technologies = toList(service.technologies);
  const keyBenefits = toList(service.keyBenefits || service.key_benefits);
  const idealFor = toList(service.idealFor || service.ideal_for);
  const businessBenefits = toList(service.businessBenefits || service.business_benefits);
  const related = toList(service.relatedServices || service.related_services || service.related);

  const image =
    resolveMediaUrl(service.featuredImage || service.featured_image || service.image) ||
    resolveMediaUrl(fallback.image) ||
    DEFAULT_HERO;

  return {
    ...fallback,
    id: service.slug || service.id || fallback.id,
    slug: service.slug || fallback.slug,
    icon: service.icon || fallback.icon || 'FaCode',
    title: service.title || fallback.title || 'Service',
    heading:
      service.heading ||
      fallback.heading ||
      (service.title ? `${service.title} Services` : 'Our Services'),
    description:
      service.shortDescription ||
      service.short_description ||
      service.description ||
      fallback.description ||
      '',
    fullDescription: service.description || fallback.fullDescription || '',
    image,
    bannerImage:
      resolveMediaUrl(service.bannerImage || service.banner_image) ||
      image,
    keyBenefits: keyBenefits.length ? keyBenefits : (fallback.keyBenefits || []),
    features: features.length ? features : (fallback.features || []),
    technologies: technologies.length ? technologies : (fallback.technologies || []),
    idealFor: idealFor.length ? idealFor : (fallback.idealFor || []),
    businessBenefits: businessBenefits.length
      ? businessBenefits
      : (fallback.businessBenefits || []),
    related: related.length ? related : (fallback.related || []),
    startingPrice: service.startingPrice ?? service.starting_price ?? null,
    isFeatured: !!(service.isFeatured ?? service.is_featured),
    displayOrder: service.displayOrder ?? service.display_order ?? 0,
  };
}

/**
 * Merge API service into static Service Details page shape.
 */
export function mapServiceToDetails(apiService, staticDetails = null) {
  if (!apiService && !staticDetails) return null;

  const explorer = mapServiceToExplorer(apiService, {
    title: staticDetails?.name,
    heading: staticDetails?.hero?.heading,
    description: staticDetails?.hero?.description,
    image: staticDetails?.hero?.image,
    features: (staticDetails?.coreServices || []).map((c) => c.title),
    technologies: staticDetails?.technologies || [],
  });

  const name = explorer.title || staticDetails?.name || 'Service';
  const slug = explorer.slug || staticDetails?.slug;

  return {
    ...(staticDetails || {}),
    slug,
    name,
    hero: {
      ...(staticDetails?.hero || {}),
      heading: explorer.heading || staticDetails?.hero?.heading || name,
      description:
        explorer.description ||
        staticDetails?.hero?.description ||
        '',
      image: explorer.bannerImage || explorer.image || staticDetails?.hero?.image,
    },
    overview: {
      ...(staticDetails?.overview || {}),
      title: explorer.heading || staticDetails?.overview?.title || name,
      mission:
        explorer.fullDescription ||
        staticDetails?.overview?.mission ||
        explorer.description,
      benefits:
        explorer.keyBenefits.length
          ? explorer.keyBenefits
          : staticDetails?.overview?.benefits || [],
      image: explorer.image || staticDetails?.overview?.image,
    },
    coreServices:
      explorer.features.length
        ? explorer.features.map((title, idx) => ({
            icon: 'FaCheck',
            title,
            description: '',
            ...(staticDetails?.coreServices?.[idx] || {}),
            title,
          }))
        : staticDetails?.coreServices || [],
    technologies: explorer.technologies.length
      ? explorer.technologies
      : staticDetails?.technologies || [],
  };
}
