import { resolveMediaUrl } from './mediaUrl';

const toList = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((v) => {
        if (v == null) return '';
        if (typeof v === 'string') return v.trim();
        if (typeof v === 'object') return String(v.title || v.name || v.label || v.value || '').trim();
        return String(v).trim();
      })
      .filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
};

const toMetrics = (value) => {
  if (!value) return [];
  let raw = value;
  if (typeof value === 'string') {
    try {
      raw = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (Array.isArray(raw)) {
    return raw
      .map((m) => ({
        value: String(m?.value ?? m?.metric ?? '').trim(),
        label: String(m?.label ?? m?.name ?? '').trim(),
      }))
      .filter((m) => m.value || m.label);
  }
  if (typeof raw === 'object' && Array.isArray(raw.metrics)) {
    return toMetrics(raw.metrics);
  }
  return [];
};

const parseExtras = (stats) => {
  if (!stats) return {};
  let raw = stats;
  if (typeof stats === 'string') {
    try {
      raw = JSON.parse(stats);
    } catch {
      return {};
    }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return raw;
};

/**
 * Normalize API case study → public/admin-friendly snake_case shape.
 */
export function mapCaseStudyToPublic(cs) {
  if (!cs) return null;

  const extras = parseExtras(cs.projectStatistics || cs.project_statistics);
  const technologies = toList(cs.technologies || cs.technology);
  const features = toList(cs.projectFeatures || cs.project_features || extras.keyFeatures);

  const galleryRaw = cs.galleryImages || cs.gallery_images || cs.gallery || [];
  const galleryUrls = Array.isArray(galleryRaw)
    ? galleryRaw
        .map((item) =>
          resolveMediaUrl(
            typeof item === 'string' ? item : item?.url || item?.image_url || item?.src || ''
          )
        )
        .filter(Boolean)
    : typeof galleryRaw === 'string'
      ? galleryRaw.split(',').map((s) => resolveMediaUrl(s.trim())).filter(Boolean)
      : [];

  const cover = resolveMediaUrl(
    cs.coverImage || cs.cover_image || cs.thumbnail || galleryUrls[0] || ''
  );
  const banner = resolveMediaUrl(
    cs.bannerImage || cs.banner_image || cs.hero_image || cover
  );

  const serviceLabel =
    typeof cs.service === 'object' && cs.service
      ? cs.service.title || cs.service.name || ''
      : extras.service || cs.service || cs.projectType || cs.project_type || '';

  const shortDescription =
    cs.shortDescription ||
    cs.short_description ||
    cs.result ||
    cs.outcome ||
    (cs.challenge ? String(cs.challenge).slice(0, 180) : '') ||
    '';

  return {
    id: cs.id,
    title: cs.title || '',
    slug: cs.slug || '',
    client_name: cs.clientName || cs.client_name || '',
    client_logo: resolveMediaUrl(cs.clientLogo || cs.client_logo || ''),
    client_position: extras.clientPosition || cs.client_position || '',
    client_review: cs.testimonial || cs.client_review || '',
    industry: cs.industry || '',
    country: cs.country || '',
    service: serviceLabel,
    duration: cs.projectDuration || cs.project_duration || cs.duration || '',
    team_size: extras.teamSize || cs.team_size || '',
    completion_date: extras.completionDate || cs.completion_date || '',
    project_url: cs.clientWebsite || cs.client_website || cs.project_url || '',
    video_url: cs.videoUrl || cs.video_url || extras.videoUrl || '',
    videoUrl: cs.videoUrl || cs.video_url || extras.videoUrl || '',
    github_url: extras.githubUrl || cs.github_url || '',
    short_description: shortDescription,
    challenge: cs.challenge || '',
    solution: cs.solution || '',
    implementation: cs.implementation || '',
    outcome: cs.result || cs.outcome || '',
    architecture: extras.architecture || cs.architecture || '',
    technology: technologies.join(', '),
    technologies,
    key_features: features,
    challenges_list: toList(extras.challengesList || cs.challenges_list),
    solutions_list: toList(extras.solutionsList || cs.solutions_list),
    before_list: toList(extras.beforeList || cs.before_list),
    after_list: toList(extras.afterList || cs.after_list),
    business_metrics: toMetrics(extras.metrics || cs.business_metrics || cs.projectStatistics),
    thumbnail: cover,
    hero_image: banner,
    coverImage: cover,
    bannerImage: banner,
    gallery_images: galleryUrls,
    gallery: galleryUrls.map((image_url, id) => ({ id, image_url, caption: '' })),
    is_featured: !!(cs.isFeatured ?? cs.is_featured),
    display_order: cs.displayOrder ?? cs.display_order ?? 0,
    status: cs.status || 'draft',
    seo_title: cs.seoTitle || cs.seo_title || '',
    meta_description: cs.seoDescription || cs.seo_description || shortDescription,
  };
}

/**
 * Unpack API row into admin form snake_case fields.
 */
export function mapCaseStudyToAdminForm(cs) {
  if (!cs) return {};
  const mapped = mapCaseStudyToPublic(cs);
  const extras = parseExtras(cs.projectStatistics || cs.project_statistics);

  return {
    ...mapped,
    project_name: extras.projectName || mapped.title,
    duration: mapped.duration,
    technology: mapped.technology,
    business_metrics: mapped.business_metrics,
    challenges_list: mapped.challenges_list.join(', '),
    solutions_list: mapped.solutions_list.join(', '),
    key_features: mapped.key_features.join(', '),
    before_list: mapped.before_list.join(', '),
    after_list: mapped.after_list.join(', '),
    gallery_images: Array.isArray(cs.galleryImages || cs.gallery_images)
      ? (cs.galleryImages || cs.gallery_images).map((g) => (typeof g === 'string' ? g : g?.url || '')).filter(Boolean).join(', ')
      : typeof (cs.galleryImages || cs.gallery_images) === 'string'
        ? cs.galleryImages || cs.gallery_images
        : mapped.gallery_images.join(', '),
  };
}

const splitList = (value) => toList(value);

/**
 * Build API create/update payload from admin form.
 * Partial updates (status/featured toggles) only map provided keys.
 */
export function mapCaseStudyAdminPayload(raw = {}) {
  const has = (...keys) => keys.some((k) => Object.prototype.hasOwnProperty.call(raw, k));

  // Partial toggle / patch — never invent defaults that overwrite existing rows
  if (!has('title', 'client_name', 'clientName', 'short_description', 'shortDescription')) {
    const partial = {};
    if (has('is_featured', 'isFeatured')) {
      partial.isFeatured = !!(raw.is_featured ?? raw.isFeatured);
    }
    if (has('status')) {
      partial.status = raw.status === 'active' ? 'published' : raw.status;
    }
    if (has('display_order', 'displayOrder')) {
      partial.displayOrder = Number(raw.display_order ?? raw.displayOrder) || 0;
    }
    if (has('slug') && String(raw.slug || '').trim()) {
      partial.slug = String(raw.slug).trim();
    }
    return partial;
  }

  const toGallery = (v) => {
    if (Array.isArray(v)) {
      return v.map((item) => (typeof item === 'string' ? item : item?.url || item?.image_url || '')).filter(Boolean);
    }
    if (typeof v === 'string' && v.trim()) {
      return v.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return [];
  };

  let metrics = [];
  if (raw.business_metrics) {
    try {
      metrics = typeof raw.business_metrics === 'string'
        ? JSON.parse(raw.business_metrics)
        : raw.business_metrics;
    } catch {
      metrics = [];
    }
  }
  if (!Array.isArray(metrics)) metrics = [];

  const shortRaw = String(
    raw.short_description ||
      raw.shortDescription ||
      raw.outcome ||
      raw.result ||
      raw.challenge ||
      ''
  ).trim();
  const shortDescription =
    shortRaw.length >= 10
      ? shortRaw.slice(0, 500)
      : shortRaw
        ? `${shortRaw}. Case study delivered by AppZ Makers.`
        : 'Case study delivered by AppZ Makers for a successful client engagement.';

  const title = String(raw.title || '').trim();
  const clientName = String(raw.client_name || raw.clientName || '').trim() || 'Client';
  const industry = String(raw.industry || '').trim() || 'General';

  const projectStatistics = {
    metrics: metrics
      .map((m) => ({ value: String(m?.value || '').trim(), label: String(m?.label || '').trim() }))
      .filter((m) => m.value || m.label),
    teamSize: raw.team_size || raw.teamSize || '',
    completionDate: raw.completion_date || raw.completionDate || '',
    githubUrl: raw.github_url || raw.githubUrl || '',
    clientPosition: raw.client_position || raw.clientPosition || '',
    architecture: raw.architecture || '',
    service: raw.service || '',
    projectName: raw.project_name || raw.projectName || '',
    challengesList: splitList(raw.challenges_list),
    solutionsList: splitList(raw.solutions_list),
    beforeList: splitList(raw.before_list),
    afterList: splitList(raw.after_list),
    keyFeatures: splitList(raw.key_features),
  };

  const payload = {
    title,
    clientName,
    industry,
    shortDescription,
    country: raw.country || undefined,
    projectDuration: raw.duration || raw.projectDuration || raw.project_duration || undefined,
    projectType: raw.project_type || raw.projectType || raw.service || undefined,
    challenge: raw.challenge || undefined,
    solution: raw.solution || undefined,
    implementation: raw.implementation || raw.process || undefined,
    result: raw.outcome || raw.result || undefined,
    coverImage: raw.thumbnail || raw.coverImage || undefined,
    bannerImage: raw.hero_image || raw.bannerImage || raw.heroImage || undefined,
    galleryImages: toGallery(raw.gallery_images || raw.galleryImages),
    technologies: splitList(raw.technology || raw.technologies),
    projectFeatures: splitList(raw.key_features || raw.projectFeatures),
    projectStatistics,
    testimonial: raw.client_review || raw.testimonial || undefined,
    clientLogo: raw.client_logo || raw.clientLogo || undefined,
    clientWebsite: raw.project_url || raw.clientWebsite || undefined,
    videoUrl: raw.video_url || raw.videoUrl || raw.youtube_url || raw.youtubeUrl || undefined,
    isFeatured: !!(raw.is_featured ?? raw.isFeatured),
    displayOrder: Number(raw.display_order ?? raw.displayOrder) || 0,
    status: raw.status === 'active' ? 'published' : raw.status || 'draft',
  };

  const slug = String(raw.slug || '').trim();
  if (slug) payload.slug = slug;

  Object.keys(payload).forEach((key) => {
    const value = payload[key];
    if (value === undefined || value === null || value === '') {
      delete payload[key];
    }
  });

  return payload;
}
