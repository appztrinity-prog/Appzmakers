import { resolveMediaUrl } from './mediaUrl';

const toIdList = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((v) => {
        if (v == null) return null;
        if (typeof v === 'object') return Number(v.id) || null;
        return Number(v) || null;
      })
      .filter((n) => Number.isInteger(n) && n > 0);
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
  }
  return [];
};

/**
 * Normalize API team → admin / UI snake_case shape.
 */
export function mapTeamToAdminForm(team) {
  if (!team) return {};

  const members = Array.isArray(team.members)
    ? team.members.map((m) => ({
        id: m.id || null,
        name: m.fullName || m.name || '',
        position: m.designation || m.position || '',
        image: resolveMediaUrl(m.profileImage || m.image || m.photo || ''),
      }))
    : [];

  const caseStudies = Array.isArray(team.caseStudies || team.case_studies)
    ? team.caseStudies || team.case_studies
    : [];
  const services = Array.isArray(team.services) ? team.services : [];
  const topicsRaw = team.mentorshipTopics ?? team.mentorship_topics ?? [];
  const mentorshipTopics = Array.isArray(topicsRaw)
    ? topicsRaw.map((t) => String(t).trim()).filter(Boolean)
    : String(topicsRaw || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

  return {
    id: team.id,
    name: team.name || '',
    slug: team.slug || '',
    logo: resolveMediaUrl(team.logo || ''),
    lead_name: team.leadName || team.lead_name || '',
    lead_position: team.leadPosition || team.lead_position || '',
    lead_image: resolveMediaUrl(team.leadImage || team.lead_image || ''),
    description: team.description || '',
    mentorship_topics: mentorshipTopics.join(', '),
    mentorshipTopics,
    section: team.section || 'family',
    members,
    case_study_ids: caseStudies.map((c) => c.id).filter(Boolean),
    service_ids: services.map((s) => s.id).filter(Boolean),
    case_studies: caseStudies,
    services,
    display_order: team.displayOrder ?? team.display_order ?? 0,
    status: team.status || 'active',
    member_count: members.length,
  };
}

/**
 * Public About / Leadership shape from API team row.
 */
export function mapTeamToPublic(team) {
  const mapped = mapTeamToAdminForm(team);
  if (!mapped?.id && !mapped?.name) return null;

  return {
    ...mapped,
    mentorshipTopics: mapped.mentorshipTopics || [],
    services: (mapped.services || []).map((s) => ({
      id: s.id,
      title: s.title || s.name || '',
      slug: s.slug || '',
    })),
    case_studies: (mapped.case_studies || []).map((c) => ({
      id: c.id,
      title: c.title || '',
      slug: c.slug || '',
    })),
  };
}

/**
 * Build API create/update payload from admin form.
 */
export function mapTeamAdminPayload(raw = {}) {
  const has = (...keys) => keys.some((k) => Object.prototype.hasOwnProperty.call(raw, k));

  // Partial status toggle
  if (!has('name', 'lead_name', 'leadName', 'members', 'logo', 'section')) {
    const partial = {};
    if (has('status')) partial.status = raw.status;
    if (has('section')) partial.section = raw.section || 'family';
    if (has('display_order', 'displayOrder')) {
      partial.displayOrder = Number(raw.display_order ?? raw.displayOrder) || 0;
    }
    return partial;
  }

  const members = Array.isArray(raw.members)
    ? raw.members
        .map((m) => ({
          ...(m.id ? { id: m.id } : {}),
          name: String(m.name || m.fullName || '').trim(),
          position: String(m.position || m.designation || '').trim(),
          image: m.image || m.profileImage || m.photo || null,
        }))
        .filter((m) => m.name && m.position)
    : [];

  const toTopics = (v) => {
    if (Array.isArray(v)) return v.map((t) => String(t).trim()).filter(Boolean);
    if (typeof v === 'string' && v.trim()) {
      return v.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return [];
  };

  const section = raw.section || 'family';
  const mentorName = String(raw.lead_name || raw.leadName || '').trim();

  const payload = {
    name:
      section === 'leadership'
        ? mentorName || String(raw.name || '').trim()
        : String(raw.name || '').trim(),
    logo: raw.logo || null,
    leadName: mentorName || null,
    leadPosition: String(raw.lead_position || raw.leadPosition || '').trim() || null,
    leadImage: raw.lead_image || raw.leadImage || null,
    description: raw.description || null,
    mentorshipTopics: toTopics(raw.mentorship_topics ?? raw.mentorshipTopics),
    section,
    members: section === 'leadership' ? [] : members,
    caseStudyIds: section === 'leadership' ? [] : toIdList(raw.case_study_ids ?? raw.caseStudyIds),
    serviceIds: section === 'leadership' ? [] : toIdList(raw.service_ids ?? raw.serviceIds),
    displayOrder: Number(raw.display_order ?? raw.displayOrder) || 0,
    status: raw.status || 'active',
  };

  const slug = String(raw.slug || '').trim();
  if (slug) payload.slug = slug;

  Object.keys(payload).forEach((key) => {
    if (payload[key] === undefined || payload[key] === '') delete payload[key];
  });

  return payload;
}
