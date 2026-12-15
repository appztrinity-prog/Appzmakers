import { resolveMediaUrl } from './mediaUrl';
import { DEFAULT_HERO } from './defaultImages';
import { sharedProcess, sharedIndustries, sharedStats } from '../data/serviceDetailsData';
import { normalizeDescription, normalizeShortDescription } from './textFormat';

const slugify = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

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
    description: normalizeShortDescription(
      service.shortDescription ||
        service.short_description ||
        service.description ||
        fallback.description ||
        ''
    ),
    fullDescription: normalizeDescription(
      service.description || fallback.fullDescription || ''
    ),
    image,
    bannerImage:
      resolveMediaUrl(service.bannerImage || service.banner_image) ||
      image,
    keyBenefits: keyBenefits.length ? keyBenefits : (fallback.keyBenefits || []),
    features: features.length ? features : (fallback.features || []),
    technologies: technologies.length ? technologies : (fallback.technologies || []),
    idealFor: idealFor.length ? idealFor : (fallback.idealFor || []),
    startingPrice: service.startingPrice ?? service.starting_price ?? null,
    isFeatured: !!(service.isFeatured ?? service.is_featured),
    displayOrder: service.displayOrder ?? service.display_order ?? 0,
    categoryId: service.categoryId ?? service.category_id ?? service.category?.id ?? null,
    category: service.category || null,
    subcategoryId: service.subcategoryId ?? service.subcategory_id ?? service.subcategory?.id ?? null,
    subcategory: service.subcategory || null,
  };
}

/**
 * Resolve where a core-service card should navigate.
 * Avoids linking back to the current service detail page.
 */
export function resolveCoreServiceHref(item, { currentSlug, services = [] } = {}) {
  const title = item?.title || '';

  const explicit = item?.href || item?.link;
  if (explicit) {
    return explicit.startsWith('/') ? explicit : `/${explicit}`;
  }

  if (item?.slug) {
    const path = String(item.slug).startsWith('/')
      ? item.slug
      : `/services/${item.slug}`;
    if (!currentSlug || !path.endsWith(`/${currentSlug}`)) return path;
  }

  const titleSlug = slugify(title);
  const match = services.find((svc) => {
    const svcSlug = svc.slug || svc.id;
    if (!svcSlug || svcSlug === currentSlug) return false;
    return (
      svcSlug === titleSlug ||
      slugify(svc.title) === titleSlug ||
      String(svc.title || '').toLowerCase() === title.toLowerCase()
    );
  });

  if (match?.slug) return `/services/${match.slug}`;

  const params = new URLSearchParams();
  if (title) params.set('interest', title);
  if (currentSlug) params.set('service', currentSlug);
  const query = params.toString();
  return query ? `/consultation?${query}` : '/consultation';
}

/** Map an admin Service record into the public service-details page shape. */
export function mapServiceToDetails(apiService) {
  if (!apiService) return null;

  const explorer = mapServiceToExplorer(apiService);
  const name = explorer.title || 'Service';
  const slug = explorer.slug;

  return {
    slug,
    name,
    category: apiService.category || null,
    subcategory: apiService.subcategory || null,
    hero: {
      heading: explorer.heading || name,
      description: explorer.description || '',
      image: explorer.bannerImage || explorer.image,
    },
    overview: {
      title: explorer.heading || name,
      description: explorer.fullDescription || '',
      benefits: explorer.keyBenefits,
      image: explorer.image,
    },
    stats: sharedStats,
    process: Array.isArray(apiService.developmentProcess || apiService.development_process)
      ? (apiService.developmentProcess || apiService.development_process)
          .map((item, idx) =>
            typeof item === 'string'
              ? { step: idx + 1, title: item.trim(), description: '' }
              : {
                  step: idx + 1,
                  title: String(item?.title || item?.name || '').trim(),
                  description: String(item?.description || item?.desc || '').trim(),
                }
          )
          .filter((item) => item.title)
      : [],
    industries: Array.isArray(apiService.industries)
      ? apiService.industries
          .map((ind) => {
            if (typeof ind === 'string') {
              return { icon: 'FaBuilding', title: ind.trim(), description: '' };
            }
            return {
              icon: ind?.icon || 'FaBuilding',
              title: String(ind?.title || ind?.name || '').trim(),
              description: String(ind?.description || ind?.desc || '').trim(),
            };
          })
          .filter((ind) => ind.title)
      : [],
    whyChooseUs: Array.isArray(apiService.whyChooseUs || apiService.why_choose_us)
      ? (apiService.whyChooseUs || apiService.why_choose_us)
          .map((item) =>
            typeof item === 'string'
              ? { title: item.trim(), description: '' }
              : {
                  title: String(item?.title || item?.name || '').trim(),
                  description: String(item?.description || item?.desc || '').trim(),
                }
          )
          .filter((item) => item.title)
      : [],
    features: explorer.features,
    coreServices: toList(apiService.features).map((feat) => {
      if (typeof feat === 'object' && feat !== null) {
        return {
          icon: feat.icon || 'FaCheck',
          title: feat.title || feat.name || '',
          description: feat.description || feat.desc || '',
          href: feat.href || feat.link || '',
          slug: feat.slug || '',
        };
      }
      return {
        icon: 'FaCheck',
        title: String(feat),
        description: '',
        slug: slugify(String(feat)),
      };
    }),
    technologies: explorer.technologies,
    cta: {
      heading: `Ready to start with ${name}?`,
      description: explorer.description,
      primaryPath: '/consultation',
      primaryLabel: 'Book Consultation',
      secondaryPath: '/quotation',
      secondaryLabel: 'Request Quote',
    },
  };
}
