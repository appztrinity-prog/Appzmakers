import { resolveMediaUrl } from './mediaUrl';
import { normalizeDescription, normalizeShortDescription } from './textFormat';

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
 * Normalize API product → public products UI shape.
 */
export function mapProductToPublic(product) {
  if (!product) return null;

  const gallery = toList(product.galleryImages || product.gallery_images);
  const screenshot =
    resolveMediaUrl(product.thumbnail || product.screenshot) ||
    resolveMediaUrl(gallery[0]) ||
    '';

  const screenshots = [
    ...(screenshot ? [screenshot] : []),
    ...gallery.map((g) => resolveMediaUrl(g)).filter(Boolean),
  ].filter((url, idx, arr) => url && arr.indexOf(url) === idx);

  const featuresRaw = product.features;
  const features = Array.isArray(featuresRaw)
    ? featuresRaw.map((f, idx) => {
        if (typeof f === 'string') return { id: idx, title: f, description: '' };
        return {
          id: f.id ?? idx,
          title: f.title || f.name || String(f),
          description: f.description || '',
        };
      })
    : [];

  return {
    id: product.id,
    slug: product.slug,
    name: product.title || product.name || 'Product',
    title: product.title || product.name || 'Product',
    shortDescription: normalizeShortDescription(
      product.shortDescription || product.short_description || ''
    ),
    description: normalizeDescription(product.description || ''),
    logo: resolveMediaUrl(product.logo) || '',
    screenshot,
    screenshots,
    demoLink:
      product.liveDemoUrl ||
      product.live_demo_url ||
      product.demoLink ||
      product.demo_link ||
      '',
    videoUrl:
      product.videoUrl ||
      product.video_url ||
      product.youtubeUrl ||
      product.youtube_url ||
      '',
    video_url:
      product.videoUrl ||
      product.video_url ||
      product.youtubeUrl ||
      product.youtube_url ||
      '',
    clients: toList(product.clients),
    relatedServices: toList(product.relatedServices || product.related_services),
    features,
    status: product.status,
    isFeatured: !!(product.isFeatured ?? product.is_featured),
    displayOrder: product.displayOrder ?? product.display_order ?? 0,
  };
}
