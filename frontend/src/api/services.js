/**
 * API service layer — connects the Vite frontend to the Express backend.
 *
 * Set VITE_USE_MOCK=true to force the in-memory mock client.
 * Default: real backend via Vite proxy (/api → http://localhost:5000).
 */

import api from './axios';
import { mock } from '../services/mockClient';
import {
  withMetaAsPagination,
  normalizeAdminRow,
  mapAdminPayload,
  settingsFromApi,
  settingsToApi,
  mapCaseStudyToPortfolio,
  normalizeSubmissionRow,
  getNextStatus,
  STATUS_PATCH_ENDPOINTS,
} from './mappers';
import { mapCaseStudyToPublic } from '../utils/caseStudyMappers';
import { mapTeamToPublic } from '../utils/teamMappers';

export const USE_MOCK =
  String(import.meta.env.VITE_USE_MOCK || 'false').toLowerCase() === 'true';

const unwrap = (response) => response.data;

const safeGet = async (realFn, mockFn) => {
  if (USE_MOCK) return mockFn();
  return realFn();
};

const entriesFrom = (data) => {
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    return Object.fromEntries(data.entries());
  }
  return { ...(data || {}) };
};

const splitName = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: 'Applicant', lastName: 'User' };
  if (parts.length === 1) return { firstName: parts[0], lastName: parts[0] };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
};

const normalizeVacancy = (v) => {
  if (!v) return v;
  const min = v.minimumSalary ?? v.minimum_salary;
  const max = v.maximumSalary ?? v.maximum_salary;
  const currency = v.currency || '';
  let salary = v.salary || v.salaryRange || '';
  if (!salary && (min != null || max != null)) {
    const fmt = (n) => (currency ? `${currency} ` : '') + Number(n).toLocaleString();
    salary =
      min != null && max != null && Number(min) !== Number(max)
        ? `${fmt(min)} - ${fmt(max)}`
        : fmt(min ?? max);
  } else if (!salary) {
    salary = v.salaryType === 'negotiable' || v.salary_type === 'negotiable'
      ? 'Negotiable'
      : 'Not specified';
  }

  const toList = (value) => {
    if (Array.isArray(value)) return value.map((x) => String(x).trim()).filter(Boolean);
    if (typeof value === 'string' && value.trim()) {
      return value.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    }
    return [];
  };

  const employment = v.employment_type || v.employmentType || '';
  return {
    ...v,
    title: v.title || v.jobTitle,
    slug: v.slug || String(v.id),
    employment_type: employment
      ? String(employment).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : employment,
    short_description:
      v.short_description ||
      v.shortDescription ||
      (v.jobDescription ? String(v.jobDescription).slice(0, 220) : ''),
    experience: v.experience || v.experienceRequired || v.experienceLevel,
    salary,
    description: v.description || v.jobDescription,
    requirements: toList(v.requirements || v.requiredSkills),
    responsibilities: toList(v.responsibilities || v.keyResponsibilities),
    skills: toList(v.skills).length
      ? toList(v.skills)
      : toList(v.requirements).slice(0, 6),
    application_deadline: v.applicationDeadline || v.application_deadline || null,
  };
};

const normalizeTeamMember = (m) => {
  if (!m) return m;
  return {
    ...m,
    name: m.name || m.fullName,
    position: m.position || m.designation || m.role,
    photo: m.photo || m.profileImage || m.image,
    slug: m.slug || String(m.id),
  };
};

const normalizeCaseStudy = (cs) => mapCaseStudyToPublic(cs);

const formatEventTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
};

const normalizeEvent = (e) => {
  if (!e) return e;
  const start = e.startDate || e.start_date || e.event_date || e.eventDate;
  const end = e.endDate || e.end_date;
  const ended = end ? new Date(end).getTime() < Date.now() : (start ? new Date(start).getTime() < Date.now() : false);
  return {
    ...e,
    event_date: start,
    event_time: e.event_time || e.startTime || e.eventTime || formatEventTime(start),
    banner: e.banner || e.coverImage || e.bannerImage,
    venue: e.venue || e.venueName || e.location,
    register_button_text: e.register_button_text || e.registerButtonText || 'Register',
    timeframe: ended ? 'past' : 'upcoming',
    speakers: e.speakers || [],
    schedules: e.schedules || [],
  };
};

const normalizeTestimonial = (t) => {
  if (!t) return t;
  return {
    ...t,
    name: t.name || t.clientName,
    company: t.company || t.companyName,
    position: t.position || t.designation || t.role || '',
    role: t.role || t.position || t.designation || '',
    experience: t.experience || '',
    photo: t.photo || t.clientPhoto || t.avatar || t.image || '',
    image: t.image || t.photo || t.clientPhoto || '',
    avatar: t.avatar || t.photo || t.clientPhoto || '',
    review: t.review || t.testimonial || t.testimonialText || t.text || t.message || '',
    text: t.text || t.testimonial || t.review || t.testimonialText || '',
    rating: Number(t.rating) || 5,
    company_logo: t.company_logo || t.companyLogo || '',
    project_name: t.project_name || t.projectName || '',
    testimonial_type: t.testimonial_type || t.testimonialType || t.type || 'client',
  };
};

const normalizeBlog = (b) => {
  if (!b) return b;
  const tags = Array.isArray(b.tags)
    ? b.tags.map((t) => (typeof t === 'string' ? t : t?.name)).filter(Boolean)
    : [];
  const profile = b.thumbnail || b.coverImage || null;
  const banner = b.bannerImage || b.banner_image || null;
  return {
    ...b,
    // Profile image → cards/listings; banner → article hero (not both under body)
    thumbnail: profile || banner,
    coverImage: profile,
    bannerImage: banner,
    description: b.excerpt || b.description,
    excerpt: b.excerpt || b.description,
    category: b.category?.name || b.categoryName || b.category || '',
    categorySlug: b.category?.slug || b.categorySlug || '',
    published_at: b.publishedAt || b.published_at,
    reading_time: b.readingTimeLabel || (b.readingTime ? `${b.readingTime} min read` : ''),
    relatedPosts: (b.relatedBlogs || b.relatedPosts || []).map((r) =>
      r ? normalizeBlog(r) : r
    ),
    tags,
  };
};

const ADMIN_ENDPOINT_MAP = {
  services: '/admin/services',
  products: '/admin/products',
  'case-studies': '/admin/case-studies',
  team: '/admin/team-members',
  teams: '/admin/teams',
  events: '/admin/events',
  blogs: '/admin/blogs',
  'blog-categories': '/admin/blog-categories',
  testimonials: '/admin/testimonials',
  faqs: '/admin/faqs',
  directors: '/admin/directors',
  awards: '/admin/awards',
  partners: '/admin/partners',
  asr: '/admin/asr',
  startups: '/admin/startups',
  'legal-pages': '/admin/legal-pages',
  managers: '/admin/managers',
  countries: '/admin/countries',
  jobs: '/admin/vacancies',
  consultations: '/admin/consultations',
  consultants: '/admin/country-managers',
  'country-managers': '/admin/country-managers',
  newsletter: '/admin/newsletter/subscribers',
  'contact-messages': '/admin/contact-enquiries',
  contact_messages: '/admin/contact-enquiries',
  'quotation-requests': '/admin/quotations',
  quotation_requests: '/admin/quotations',
  quotations: '/admin/quotations',
  'job-applications': '/admin/job-applications',
  job_applications: '/admin/job-applications',
  'project-enquiries': '/admin/contact-enquiries',
  project_enquiries: '/admin/contact-enquiries',
  enquiries: '/admin/contact-enquiries',
  'product-requests': '/admin/product-requests',
  product_requests: '/admin/product-requests',
  'event-registrations': '/admin/events',
};

export const homeApi = {
  getHomeData: () =>
    safeGet(
      async () => {
        const [
          services,
          products,
          caseStudies,
          team,
          events,
          testimonials,
          jobs,
          blogs,
          settings,
        ] = await Promise.all([
          api.get('/services', { params: { limit: 6 } }).then(unwrap),
          api.get('/products', { params: { limit: 6 } }).then(unwrap),
          api.get('/case-studies', { params: { limit: 6 } }).then(unwrap),
          api.get('/team-members', { params: { limit: 4 } }).then(unwrap),
          api.get('/events/upcoming', { params: { limit: 4 } }).then(unwrap),
          api.get('/testimonials', { params: { limit: 6 } }).then(unwrap),
          api.get('/vacancies', { params: { limit: 4 } }).then(unwrap),
          api.get('/blogs', { params: { limit: 4 } }).then(unwrap),
          api.get('/settings').then(unwrap),
        ]);

        return {
          success: true,
          data: {
            hero: null,
            badges: [],
            trustedCompanies: [],
            services: services.data || [],
            statistics: [],
            portfolio: [],
            products: products.data || [],
            whyChoose: null,
            whyChooseFeatures: [],
            caseStudies: (caseStudies.data || []).map(normalizeCaseStudy),
            team: (team.data || []).map(normalizeTeamMember),
            events: (events.data || []).map(normalizeEvent),
            testimonials: (testimonials.data || []).map(normalizeTestimonial),
            faqs: [],
            jobs: (jobs.data || []).map(normalizeVacancy),
            blogs: (blogs.data || []).map(normalizeBlog),
            footer: null,
            settings: settings.data || {},
          },
        };
      },
      () => homeApi._mockHome()
    ),

  _mockHome: () => {
    const active = (arr, extra = () => true) =>
      mock
        .raw(arr)
        .filter(
          (i) =>
            (i.status === undefined ||
              ['active', 'published', 'upcoming'].includes(i.status)) &&
            extra(i)
        );
    return Promise.resolve({
      success: true,
      data: {
        hero: mock.raw('hero').find((h) => h.is_active) || mock.raw('hero')[0] || null,
        badges: [...mock.raw('hero_badges')].sort(
          (a, b) => a.display_order - b.display_order
        ),
        trustedCompanies: active('trusted_companies'),
        services: active('services').slice(0, 6),
        statistics: [...mock.raw('statistics')].sort(
          (a, b) => a.display_order - b.display_order
        ),
        portfolio: active('portfolio', (i) => i.is_featured).slice(0, 8),
        products: active('products').slice(0, 6),
        whyChoose:
          mock.raw('why_choose').find((w) => w.is_active) ||
          mock.raw('why_choose')[0] ||
          null,
        whyChooseFeatures: [...mock.raw('why_choose_features')].sort(
          (a, b) => a.display_order - b.display_order
        ),
        caseStudies: active('case_studies').slice(0, 6),
        team: active('team', (i) => i.is_featured).slice(0, 4),
        events: mock
          .raw('events')
          .filter((e) => e.status === 'upcoming')
          .slice(0, 4),
        testimonials: active('testimonials').slice(0, 6),
        faqs: active('faqs').slice(0, 8),
        jobs: active('jobs').slice(0, 4),
        blogs: mock
          .raw('blogs')
          .filter((b) => b.status === 'published')
          .slice(0, 4),
        footer: mock.raw('footer') || null,
        settings: mock.raw('settings'),
      },
    });
  },

  getFooter: () =>
    safeGet(
      () => api.get('/settings').then((r) => ({
        success: true,
        data: { footer: r.data.data, links: {} },
      })),
      () => {
        const links = mock.raw('footer_links').filter((l) => l.status === 'active');
        const grouped = {};
        links.forEach((l) => {
          if (!grouped[l.link_group]) grouped[l.link_group] = [];
          grouped[l.link_group].push(l);
        });
        return Promise.resolve({
          success: true,
          data: { footer: mock.raw('footer'), links: grouped },
        });
      }
    ),

  getSettings: () =>
    safeGet(
      () => api.get('/settings').then(unwrap),
      () => mock.getSettings()
    ),

  getAbout: () =>
    safeGet(
      async () => {
        const [settings, teams, testimonials, directors, awards, partners] = await Promise.all([
          api.get('/settings').then(unwrap),
          api.get('/teams', { params: { limit: 50 } }).then(unwrap).catch(() => ({ data: [] })),
          api.get('/testimonials', { params: { limit: 20 } }).then(unwrap),
          api.get('/directors', { params: { limit: 50 } }).then(unwrap).catch(() => ({ data: [] })),
          api.get('/awards', { params: { limit: 50 } }).then(unwrap).catch(() => ({ data: [] })),
          api.get('/partners', { params: { limit: 50 } }).then(unwrap).catch(() => ({ data: [] })),
        ]);

        const allTeams = (teams.data || [])
          .map(mapTeamToPublic)
          .filter(Boolean)
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

        // Section is team-level: leadership → About Leadership; family → About AppZ Family
        const executiveTeams = allTeams.filter((t) => t.section === 'executive');
        const leadershipTeams = allTeams.filter((t) => t.section === 'leadership');
        const appzFamilyTeams = allTeams.filter((t) => t.section === 'family');

        return {
          success: true,
          data: {
            sections: {},
            values: [],
            timeline: [],
            achievements: [],
            executiveTeams,
            leadershipTeams,
            appzFamilyTeams,
            boardOfDirectors: (directors.data || []).map((d) => ({
              ...d,
              image: d.image || d.photo || '',
              banner_image: d.bannerImage || d.banner_image || '',
              tagline: d.tagline || '',
              biography: d.biography || d.description || '',
              quote: d.quote || '',
              email: d.email || '',
              phone: d.phone || '',
              location: d.location || '',
              website: d.website || '',
              linkedin: d.linkedin || d.linkedinUrl || '',
              twitter: d.twitter || '',
              facebook: d.facebook || '',
              instagram: d.instagram || '',
              youtube: d.youtube || '',
              experience_years: d.experienceYears ?? d.experience_years ?? '',
              education: Array.isArray(d.education) ? d.education : [],
              experience: Array.isArray(d.experience) ? d.experience : [],
              achievements: Array.isArray(d.achievements) ? d.achievements : [],
              specialties: Array.isArray(d.specialties) ? d.specialties : [],
            })),
            awards: (awards.data || []).map((a) => ({
              ...a,
              type: a.type === 'participant' ? 'participant' : 'award',
              image: a.image || '',
              display_order: a.displayOrder ?? a.display_order ?? 0,
            })),
            partners: (partners.data || []).map((p) => ({
              ...p,
              logo: p.logo || '',
              cover_image: p.coverImage || p.cover_image || '',
              short_description: p.shortDescription || p.short_description || '',
              description: p.description || '',
              display_order: p.displayOrder ?? p.display_order ?? 0,
            })),
            gallery: [],
            branches: [],
            testimonials: (testimonials.data || []).map(normalizeTestimonial),
            settings: settings.data || {},
          },
        };
      },
      () => {
        const sections = {};
        mock.raw('about_content').forEach((c) => {
          sections[c.section_key] = c;
        });
        const active = (list) =>
          [...(list || [])]
            .filter((i) => i.status !== 'inactive')
            .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
        return Promise.resolve({
          success: true,
          data: {
            sections,
            values: active(mock.raw('about_values')),
            timeline: active(mock.raw('about_timeline')),
            achievements: active(mock.raw('about_achievements')),
            executiveTeams: [],
            leadershipTeams: [],
            appzFamilyTeams: [],
            boardOfDirectors: active(mock.raw('board_of_directors')),
            awards: active(mock.raw('about_awards')),
            partners: [],
            gallery: active(mock.raw('about_gallery')),
            branches: active(mock.raw('branches')),
            testimonials: mock
              .raw('testimonials')
              .filter((t) => t.status === 'active')
              .sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
          },
        });
      }
    ),

  getFounder: () =>
    safeGet(
      () => Promise.resolve({ success: true, data: { founder: null, timeline: [], achievements: [] } }),
      () =>
        Promise.resolve({
          success: true,
          data: {
            founder: mock.raw('founder')[0] || null,
            timeline: [...mock.raw('founder_timeline')].sort(
              (a, b) => a.display_order - b.display_order
            ),
            achievements: [...mock.raw('founder_achievements')].sort(
              (a, b) => a.display_order - b.display_order
            ),
          },
        })
    ),

  getContactSettings: () =>
    safeGet(
      () => api.get('/settings').then(unwrap),
      () => mock.getSettings()
    ),

  getSeo: (slug) =>
    safeGet(
      () => Promise.resolve({ success: true, data: null }),
      () =>
        Promise.resolve({
          success: true,
          data: mock.raw('seo').find((s) => s.page_slug === slug) || null,
        })
    ),
};

export const publicApi = {
  getCountries: (params) =>
    api.get('/countries', { params: { withManagers: true, ...params } }).then(unwrap),

  getCountryManagers: (countryId) =>
    api.get(`/countries/${countryId}/managers`).then(unwrap),

  getConsultants: (params) =>
    api.get('/consultations/consultants', { params }).then(unwrap),

  getConsultantAvailability: (params) =>
    api.get('/consultations/availability', { params }).then(unwrap),

  getStartups: (params) =>
    safeGet(
      () => api.get('/startups', { params }).then(unwrap).then(withMetaAsPagination),
      () => Promise.resolve({ success: true, data: [] })
    ),

  getStartup: (slug) =>
    safeGet(
      () => api.get(`/startups/${slug}`).then(unwrap),
      () => Promise.resolve({ success: true, data: null })
    ),

  getServices: (params) =>
    safeGet(
      () => api.get('/services', { params }).then(unwrap).then(withMetaAsPagination),
      () => mock.getActive('services', params)
    ),

  getServiceCategories: () =>
    safeGet(
      () => api.get('/service-categories').then(unwrap),
      () => Promise.resolve({ success: true, data: { categories: [], uncategorized: [] } })
    ),

  getServiceCategory: (slug) =>
    safeGet(
      () => api.get(`/service-categories/${slug}`).then(unwrap),
      () => Promise.resolve({ success: true, data: null })
    ),

  getService: (slug) =>
    safeGet(
      () => api.get(`/services/${slug}`).then(unwrap),
      () => {
        const service = mock.raw('services').find((s) => s.slug === slug);
        if (!service) return Promise.resolve({ success: true, data: null });
        return Promise.resolve({
          success: true,
          data: {
            ...service,
            features: mock
              .raw('service_features')
              .filter((f) => f.service_id === service.id),
            technologies: mock
              .raw('service_technologies')
              .filter((t) => t.service_id === service.id),
            faqs: mock
              .raw('service_faqs')
              .filter((f) => f.service_id === service.id),
            relatedServices: mock
              .raw('services')
              .filter((s) => s.id !== service.id && s.status === 'active')
              .slice(0, 4),
          },
        });
      }
    ),

  getProducts: (params) =>
    safeGet(
      () => api.get('/products', { params }).then(unwrap).then(withMetaAsPagination),
      () => mock.getActive('products', params)
    ),

  getProduct: (slug) =>
    safeGet(
      () => api.get(`/products/${slug}`).then(unwrap),
      () => {
        const product = mock.raw('products').find((p) => p.slug === slug);
        if (!product) return Promise.resolve({ success: true, data: null });
        return Promise.resolve({
          success: true,
          data: {
            ...product,
            features: mock
              .raw('product_features')
              .filter((f) => f.product_id === product.id),
            screenshots: mock
              .raw('product_screenshots')
              .filter((s) => s.product_id === product.id),
          },
        });
      }
    ),

  getPortfolio: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/case-studies', { params: { ...params, limit: params?.limit || 50 } }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(mapCaseStudyToPortfolio),
        };
      },
      () => mock.getActive('portfolio', params)
    ),

  getPortfolioItem: (slug) =>
    safeGet(
      async () => {
        const body = await api.get(`/case-studies/${slug}`).then(unwrap);
        return { ...body, data: mapCaseStudyToPortfolio(normalizeCaseStudy(body.data)) };
      },
      () => mock.getBySlug('portfolio', slug)
    ),

  getPortfolioCategories: () =>
    safeGet(
      async () => {
        const body = await api.get('/case-studies', { params: { limit: 100 } }).then(unwrap);
        const industries = [...new Set((body.data || []).map((c) => c.industry).filter(Boolean))];
        return {
          success: true,
          data: industries.map((name, id) => ({ id: id + 1, name })),
        };
      },
      () => mock.listAll('portfolio-categories')
    ),

  getCaseStudies: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/case-studies', { params }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(normalizeCaseStudy),
        };
      },
      () => mock.getActive('case-studies', params)
    ),

  getFeaturedCaseStudy: () =>
    safeGet(
      async () => {
        const body = await api
          .get('/case-studies', { params: { limit: 20 } })
          .then(unwrap);
        const list = (body.data || []).map(normalizeCaseStudy);
        const featured =
          list.find((c) => c.isFeatured || c.is_featured) || list[0] || null;
        return { success: true, data: featured };
      },
      () => {
        const cs =
          mock
            .raw('case_studies')
            .find(
              (c) =>
                (c.is_featured === 1 || c.is_featured === '1') &&
                c.status === 'published'
            ) ||
          mock.raw('case_studies').find((c) => c.status === 'published');
        return Promise.resolve({ success: true, data: cs || null });
      }
    ),

  getCaseStudy: (slug) =>
    safeGet(
      async () => {
        const body = await api.get(`/case-studies/${slug}`).then(unwrap);
        return { ...body, data: normalizeCaseStudy(body.data) };
      },
      () => mock.getBySlug('case-studies', slug)
    ),

  getTeam: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/team-members', { params }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(normalizeTeamMember),
        };
      },
      () => mock.getActive('team', params)
    ),

  getTeamMember: (slugOrId) =>
    safeGet(
      async () => {
        const id = Number(slugOrId);
        if (Number.isInteger(id) && id > 0) {
          const body = await api.get(`/team-members/${id}`).then(unwrap);
          return { ...body, data: normalizeTeamMember(body.data) };
        }
        const list = await api
          .get('/team-members', { params: { limit: 100 } })
          .then(unwrap);
        const match = (list.data || [])
          .map(normalizeTeamMember)
          .find(
            (m) =>
              String(m.id) === String(slugOrId) ||
              m.slug === slugOrId ||
              String(m.name || '')
                .toLowerCase()
                .replace(/\s+/g, '-') === String(slugOrId).toLowerCase()
          );
        return { success: true, data: match || null };
      },
      () => mock.getBySlug('team', slugOrId)
    ),

  getEvents: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/events', { params }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(normalizeEvent),
        };
      },
      () => mock.getActive('events', params)
    ),

  getUpcomingEvents: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/events/upcoming', { params }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(normalizeEvent),
        };
      },
      () => mock.getActive('events', params)
    ),

  getPastEvents: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/events/past', { params }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(normalizeEvent),
        };
      },
      () => mock.getActive('events', { ...params, status: 'past' })
    ),

  getEvent: (slug) =>
    safeGet(
      async () => {
        const body = await api.get(`/events/${slug}`).then(unwrap);
        return { ...body, data: normalizeEvent(body.data) };
      },
      () => mock.getBySlug('events', slug)
    ),

  getBlogs: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/blogs', { params }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(normalizeBlog),
        };
      },
      () => mock.getActive('blogs', params)
    ),

  getBlog: (slug) =>
    safeGet(
      async () => {
        const body = await api.get(`/blogs/${slug}`).then(unwrap);
        return { ...body, data: normalizeBlog(body.data) };
      },
      () => mock.getBySlug('blogs', slug)
    ),

  getBlogCategories: () =>
    safeGet(
      async () => {
        const body = await api.get('/blogs', { params: { limit: 50 } }).then(unwrap);
        const names = [
          ...new Set(
            (body.data || [])
              .map((b) => b.category?.name || b.categoryName || (typeof b.category === 'string' ? b.category : ''))
              .filter(Boolean)
          ),
        ];
        return { success: true, data: names.map((name) => ({ name, slug: name })) };
      },
      () => mock.listAll('blog-categories')
    ),

  getJobs: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/vacancies', { params }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(normalizeVacancy),
        };
      },
      () => mock.getActive('jobs', params)
    ),

  getJob: (slug) =>
    safeGet(
      async () => {
        const body = await api.get(`/vacancies/${slug}`).then(unwrap);
        return { ...body, data: normalizeVacancy(body.data) };
      },
      () => mock.getBySlug('jobs', slug)
    ),

  getFaqs: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/faqs', { params }).then(unwrap)
        );
        return {
          ...body,
          data: body.data || [],
        };
      },
      () => mock.getActive('faqs')
    ),

  getAward: (id) =>
    safeGet(
      () => api.get(`/awards/${id}`).then(unwrap),
      () => {
        const row = mock
          .raw('about_awards')
          .find((a) => String(a.id) === String(id) && a.status !== 'inactive');
        return Promise.resolve({ success: true, data: row || null });
      }
    ),

  getPartners: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/partners', { params }).then(unwrap)
        );
        return { ...body, data: body.data || [] };
      },
      () => Promise.resolve({ success: true, data: [] })
    ),

  getPartner: (id) =>
    safeGet(
      () => api.get(`/partners/${id}`).then(unwrap),
      () => Promise.resolve({ success: true, data: null })
    ),

  getAsrList: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/asr', { params }).then(unwrap)
        );
        return { ...body, data: body.data || [] };
      },
      () => Promise.resolve({ success: true, data: [] })
    ),

  getAsrBySlug: (idOrSlug) =>
    safeGet(
      () => api.get(`/asr/${idOrSlug}`).then(unwrap),
      () => Promise.resolve({ success: true, data: null })
    ),

  getLegalPages: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/legal-pages', { params }).then(unwrap)
        );
        return { ...body, data: body.data || [] };
      },
      () => Promise.resolve({ success: true, data: [] })
    ),

  getLegalPage: (slug) => {
    if (USE_MOCK) return Promise.resolve({ success: false, data: null });
    return api.get(`/legal-pages/${slug}`).then(unwrap);
  },

  getTestimonials: (params) =>
    safeGet(
      async () => {
        const body = withMetaAsPagination(
          await api.get('/testimonials', { params }).then(unwrap)
        );
        return {
          ...body,
          data: (body.data || []).map(normalizeTestimonial),
        };
      },
      () => mock.getActive('testimonials')
    ),

  getBranches: () =>
    Promise.resolve({ success: true, data: [] }),

  submitConsultation: async (data) => {
    if (USE_MOCK) return mock.create('consultations', entriesFrom(data));

    const raw = entriesFrom(data);
    const preferredDate =
      raw.preferredDate ||
      raw.preferred_date ||
      new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    const preferredTime = raw.preferredTime || raw.preferred_time || '10:00';

    let countryId = raw.countryId || raw.country_id;
    if (!countryId) {
      const countries = await api.get('/countries', { params: { limit: 1 } }).then(unwrap);
      countryId = countries.data?.[0]?.id;
    }

    const payload = {
      fullName: raw.fullName || raw.name || raw.full_name,
      email: raw.email,
      phone: raw.phone || 'N/A',
      companyName: raw.companyName || raw.business || raw.company || null,
      countryId: Number(countryId),
      preferredLanguage: raw.preferredLanguage || raw.preferred_language || 'en',
      meetingPlatform: raw.meetingPlatform || raw.meeting_platform || 'google_meet',
      preferredDate,
      preferredTime,
      customerTimezone: raw.customerTimezone || raw.customer_timezone || 'UTC',
      projectDescription: raw.projectDescription || raw.message || raw.additionalNotes || null,
      additionalNotes: raw.additionalNotes || raw.message || null,
      budget: raw.budget || null,
      currency: raw.currency || '',
    };

    const managerId = raw.managerId || raw.manager_id;
    if (managerId) payload.managerId = Number(managerId);
    if (raw.turnstileToken) payload.turnstileToken = raw.turnstileToken;

    return api.post('/consultations', payload).then(unwrap);
  },

  sendProductRequestOtp: (data) => {
    const raw = entriesFrom(data);
    return api
      .post('/product-requests/email-otp/send', {
        email: raw.email,
        purpose: raw.purpose,
      })
      .then(unwrap);
  },

  verifyProductRequestOtp: (data) => {
    const raw = entriesFrom(data);
    return api
      .post('/product-requests/email-otp/verify', {
        email: raw.email,
        purpose: raw.purpose,
        otp: raw.otp,
      })
      .then(unwrap);
  },

  submitProductRequest: (data) => {
    const raw = entriesFrom(data);
    return api
      .post('/product-requests', {
        requestType: raw.requestType || raw.type,
        productId: raw.productId,
        country: raw.country,
        fullName: raw.fullName,
        email: raw.email,
        phone: raw.phone,
        companyDetails: raw.companyDetails,
        address: raw.address,
        emailVerificationToken: raw.emailVerificationToken,
        turnstileToken: raw.turnstileToken,
      })
      .then(unwrap);
  },

  submitNewsletter: (data) => {
    if (USE_MOCK) return mock.create('newsletter', entriesFrom(data));
    const raw = entriesFrom(data);
    return api
      .post('/newsletter/subscribe', {
        email: raw.email,
        fullName: raw.fullName || raw.name || null,
        country: raw.country || null,
        preferredLanguage: raw.preferredLanguage || 'en',
        source: raw.source || 'footer',
      })
      .then(unwrap);
  },

  submitContact: (data) => {
    if (USE_MOCK) return mock.create('contact-messages', entriesFrom(data));
    const raw = entriesFrom(data);
    return api
      .post('/contact', {
        fullName: raw.fullName || raw.name,
        email: raw.email,
        phone: raw.phone || null,
        subject: raw.subject || 'Website enquiry',
        message: raw.message,
        companyName: raw.companyName || raw.company || null,
        country: raw.country || null,
        source: 'website',
        preferredContactMethod: 'email',
        turnstileToken: raw.turnstileToken,
      })
      .then(unwrap);
  },

  submitProjectEnquiry: (data) => {
    if (USE_MOCK) return mock.create('project-enquiries', entriesFrom(data));

    const raw = entriesFrom(data);
    const fd = new FormData();
    fd.append('fullName', raw.contact_name || raw.fullName || raw.name || 'Enquiry');
    fd.append('email', raw.email);
    fd.append('phone', raw.phone || '');
    fd.append('companyName', raw.business_name || raw.companyName || '');
    fd.append(
      'subject',
      raw.project_type
        ? `Project enquiry: ${raw.project_type}`
        : 'Project enquiry'
    );
    fd.append(
      'message',
      [
        raw.description || '',
        raw.budget ? `Budget: ${raw.budget}` : '',
        raw.timeline ? `Timeline: ${raw.timeline}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    );
    fd.append('source', 'website');
    fd.append('preferredContactMethod', 'email');
    if (raw.turnstileToken) fd.append('turnstileToken', raw.turnstileToken);

    const file = raw.attachment || raw.enquiry || raw.file;
    if (file instanceof File) fd.append('enquiry', file);

    return api.post('/contact', fd).then(unwrap);
  },

  submitQuotation: (data) => {
    if (USE_MOCK) return mock.create('quotation-requests', entriesFrom(data));

    const raw = entriesFrom(data);
    const fd = new FormData();
    fd.append('fullName', raw.fullName || raw.name);
    fd.append('email', raw.email);
    fd.append('phone', raw.phone || 'N/A');
    fd.append('companyName', raw.companyName || raw.company || '');
    fd.append(
      'projectTitle',
      raw.projectTitle || raw.project_title || 'Project quotation request'
    );
    fd.append(
      'projectDescription',
      raw.projectDescription || raw.requirements || 'Quotation request from website'
    );
    fd.append('preferredContactMethod', 'email');
    if (raw.project_budget || raw.budget) {
      fd.append('budget', raw.project_budget || raw.budget);
    }
    if (raw.timeline) fd.append('timeline', raw.timeline);
    if (raw.country) fd.append('country', raw.country);
    if (raw.currency) fd.append('currency', raw.currency);
    if (raw.turnstileToken) fd.append('turnstileToken', raw.turnstileToken);

    const file = raw.srs || raw.srs_file || raw.file;
    if (file instanceof File) fd.append('file', file);

    return api.post('/quotation-request', fd).then(unwrap);
  },

  submitJobApplication: (data) => {
    if (USE_MOCK) return mock.create('job-applications', entriesFrom(data));

    const raw = entriesFrom(data);
    const { firstName, lastName } = splitName(raw.name || raw.fullName);
    const vacancyId = raw.vacancyId || raw.job_id || raw.jobId;

    if (!vacancyId || vacancyId === 'general' || vacancyId === 'internship') {
      const err = new Error('Please apply to a specific open position');
      err.response = {
        data: { message: 'Please select an open position and apply from that job.' },
      };
      return Promise.reject(err);
    }

    const fd = new FormData();
    fd.append('vacancyId', String(vacancyId));
    fd.append('firstName', raw.firstName || firstName);
    fd.append('lastName', raw.lastName || lastName);
    fd.append('email', raw.email);
    fd.append('phone', raw.phone || 'N/A');
    if (raw.cover_letter || raw.coverLetter) {
      fd.append('coverLetter', raw.cover_letter || raw.coverLetter);
    }
    if (raw.linkedin || raw.linkedinUrl) {
      fd.append('linkedinUrl', raw.linkedin || raw.linkedinUrl);
    }
    if (raw.portfolio || raw.portfolioUrl) {
      fd.append('portfolioUrl', raw.portfolio || raw.portfolioUrl);
    }

    const resume = raw.resume || raw.file;
    if (resume instanceof File) {
      fd.append('file', resume);
    }

    return api.post('/jobs/apply', fd).then(unwrap);
  },

  submitEventRegistration: (data) => {
    if (USE_MOCK) return mock.create('event-registrations', entriesFrom(data));

    const raw = entriesFrom(data);
    const eventId = raw.eventId || raw.event_id;
    return api
      .post(`/events/${eventId}/register`, {
        fullName: raw.fullName || raw.name,
        email: raw.email,
        phone: raw.phone || null,
        company: raw.company || null,
        designation: raw.designation || null,
        country: raw.country || null,
      })
      .then(unwrap);
  },
};

export const authApi = {
  login: async (data) => {
    if (USE_MOCK) return mock.login(data);
    const payload = {
      email: String(data?.email || '').trim().toLowerCase(),
      password: String(data?.password || '').trim(),
    };
    const body = await api.post('/auth/login', payload).then(unwrap);
    // Normalize backend `{ token, admin }` → frontend `{ token, user }`
    return {
      ...body,
      data: {
        token: body.data?.token,
        user: body.data?.admin || body.data?.user,
        admin: body.data?.admin,
      },
    };
  },
  getProfile: async () => {
    if (USE_MOCK) return mock.profile();
    const body = await api.get('/auth/profile').then(unwrap);
    const admin = body.data;
    return {
      ...body,
      data: admin
        ? {
            ...admin,
            name: admin.fullName || admin.name,
            role: admin.role || admin.userRole,
          }
        : admin,
    };
  },
  updateProfile: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true, data })
      : api.put('/auth/profile', data).then(unwrap).catch(() => ({ success: true, data })),
  requestChangePasswordOtp: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true })
      : api.post('/auth/change-password/request-otp', data).then(unwrap),
  verifyChangePasswordOtp: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true, data: { verificationToken: 'mock-token' } })
      : api.post('/auth/change-password/verify-otp', data).then(unwrap),
  changePassword: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true })
      : api.put('/auth/change-password', data).then(unwrap),
  requestChangeEmailCurrentOtp: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true })
      : api.post('/auth/change-email/request-current-otp', data).then(unwrap),
  verifyChangeEmailCurrentOtp: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true, data: { currentEmailToken: 'mock-token' } })
      : api.post('/auth/change-email/verify-current-otp', data).then(unwrap),
  requestChangeEmailNewOtp: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true })
      : api.post('/auth/change-email/request-new-otp', data).then(unwrap),
  changeEmail: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true, data })
      : api.put('/auth/change-email', data).then(unwrap),
  forgotPassword: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true })
      : api.post('/auth/forgot-password', data).then(unwrap),
  verifyForgotPasswordOtp: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true, data: { resetToken: 'mock-token' } })
      : api.post('/auth/forgot-password/verify-otp', data).then(unwrap),
  resetPassword: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true })
      : api.post('/auth/reset-password', data).then(unwrap),
};

export const adminApi = {
  getDashboard: () =>
    safeGet(
      async () => {
        const [
          consultations,
          quotations,
          enquiries,
          applications,
          newsletter,
          services,
          products,
          caseStudies,
          blogs,
          recentEnquiries,
          recentApplications,
        ] = await Promise.allSettled([
          api.get('/admin/consultations/dashboard').then(unwrap),
          api.get('/admin/quotations/dashboard').then(unwrap),
          api.get('/admin/contact-enquiries/analytics').then(unwrap),
          api.get('/admin/job-applications/analytics').then(unwrap),
          api.get('/admin/newsletter/dashboard').then(unwrap),
          api.get('/admin/services', { params: { limit: 1 } }).then(unwrap),
          api.get('/admin/products', { params: { limit: 1 } }).then(unwrap),
          api.get('/admin/case-studies', { params: { limit: 1 } }).then(unwrap),
          api.get('/admin/blogs', { params: { limit: 1 } }).then(unwrap),
          api.get('/admin/contact-enquiries', { params: { limit: 5 } }).then(unwrap),
          api.get('/admin/job-applications', { params: { limit: 5 } }).then(unwrap),
        ]);

        const val = (r) => (r.status === 'fulfilled' ? r.value?.data : null);
        const listVal = (r) => (r.status === 'fulfilled' ? r.value?.data || [] : []);
        const metaTotal = (r) => (r.status === 'fulfilled' ? r.value?.meta?.total ?? 0 : 0);
        const cons = val(consultations) || {};
        const quot = val(quotations) || {};
        const enq = val(enquiries) || {};
        const apps = val(applications) || {};
        const news = val(newsletter) || {};

        const enquiryRows = listVal(recentEnquiries).map(normalizeSubmissionRow);
        const applicationRows = listVal(recentApplications).map(normalizeSubmissionRow);

        return {
          success: true,
          data: {
            stats: {
              services: metaTotal(services),
              products: metaTotal(products),
              portfolio: metaTotal(caseStudies),
              blogs: metaTotal(blogs),
              consultations: cons.pending ?? 0,
              enquiries: enq.enquiriesByStatus?.new ?? enq.totalEnquiries ?? 0,
              quotations: quot.pendingQuotations ?? 0,
              applications: apps.applicationsByStatus?.applied ?? apps.totalApplications ?? 0,
              subscribers: news.activeSubscribers ?? news.totalSubscribers ?? 0,
            },
            recentConsultations: (cons.recentBookings || []).map((c) => ({
              ...c,
              name: c.fullName || c.name,
              created_at: c.createdAt || c.created_at,
            })),
            recentEnquiries: enquiryRows,
            recentQuotations: [],
            recentApplications: applicationRows,
            activities: [],
            monthlyEnquiries: enq.monthlyEnquiries
              ? [{ month: 'This month', count: enq.monthlyEnquiries }]
              : [],
          },
        };
      },
      () => adminApi._mockDashboard()
    ),

  _mockDashboard: () => {
    const stats = {
      services: mock.raw('services').length,
      products: mock.raw('products').length,
      portfolio: mock.raw('portfolio').length,
      blogs: mock.raw('blogs').filter((b) => b.status === 'published').length,
      team: mock.raw('team').length,
      consultations: mock.raw('consultations').length,
      enquiries: mock.raw('project_enquiries').length,
      quotations: mock.raw('quotation_requests').length,
      applications: mock.raw('job_applications').length,
      subscribers: mock.raw('newsletter').filter((s) => s.status === 'active').length,
      events: mock.raw('event_registrations').length,
      messages: mock.raw('contact_messages').filter((m) => m.status === 'unread').length,
    };
    return Promise.resolve({
      success: true,
      data: {
        stats,
        recentConsultations: mock.raw('consultations').slice(0, 5),
        recentEnquiries: mock.raw('project_enquiries').slice(0, 5),
        recentQuotations: mock.raw('quotation_requests').slice(0, 5),
        recentApplications: mock.raw('job_applications').slice(0, 5),
        activities: [],
        monthlyEnquiries: [],
      },
    });
  },

  getSettings: () =>
    safeGet(
      async () => {
        const body = await api.get('/admin/settings').then(unwrap);
        return { ...body, data: settingsFromApi(body.data) };
      },
      async () => {
        const mockSettings = await mock.getSettings();
        return { ...mockSettings, data: settingsFromApi(mockSettings.data || mockSettings) };
      }
    ),

  updateSettings: (data) =>
    safeGet(
      () => api.put('/admin/settings', settingsToApi(data)).then(unwrap).then((res) => ({
        ...res,
        data: settingsFromApi(res.data || res),
      })),
      () => mock.updateSettings(data)
    ),

  getSeo: () =>
    safeGet(
      () => mock.getSeo(),
      () => mock.getSeo()
    ),

  updateSeo: (data) =>
    USE_MOCK
      ? Promise.resolve({ success: true })
      : Promise.resolve({ success: true }),

  getFooter: () =>
    safeGet(
      () => mock.getFooter(),
      () => mock.getFooter()
    ),

  updateFooter: (data) =>
    safeGet(
      () => mock.updateFooter(data),
      () => mock.updateFooter(data)
    ),

  uploadMedia: async (formData) => {
    if (USE_MOCK) {
      const file =
        formData instanceof FormData
          ? formData.get('file') || formData.get('image')
          : formData;
      const res = await mock.uploadMedia(file);
      const url = res?.data?.file_url || res?.data?.url;
      return { ...res, data: { ...res.data, url, file_url: url } };
    }

    const res = await api.post('/upload/image', formData).then(unwrap);
    const payload = res?.data ?? res;
    const url =
      payload?.url ||
      payload?.file_url ||
      payload?.fileUrl ||
      res?.url ||
      res?.file_url;
    if (!url) {
      const err = new Error(res?.message || 'Upload succeeded but no file URL was returned');
      err.response = { data: res };
      throw err;
    }
    return { ...res, data: { ...(typeof payload === 'object' ? payload : {}), url, file_url: url } };
  },

  updateLogo: (formDataOrFile) => {
    if (USE_MOCK) {
      const file =
        formDataOrFile instanceof FormData
          ? formDataOrFile.get('file') || formDataOrFile.get('image')
          : formDataOrFile;
      return mock
        .uploadMedia(file)
        .then((r) => mock.updateSettings({ company_logo: r.data.file_url }));
    }

    const fd =
      formDataOrFile instanceof FormData
        ? formDataOrFile
        : (() => {
            const f = new FormData();
            f.append('file', formDataOrFile);
            return f;
          })();

    return api.patch('/admin/settings/logo', fd).then(unwrap);
  },

  /**
   * PATCH /api/admin/settings/home-banner
   * Uploads a hero/banner image and stores its URL in website_settings.home_banner.
   */
  updateHomeBanner: (formDataOrFile) => {
    if (USE_MOCK) {
      const file =
        formDataOrFile instanceof FormData
          ? formDataOrFile.get('file') || formDataOrFile.get('image')
          : formDataOrFile;
      return mock
        .uploadMedia(file)
        .then((r) => mock.updateSettings({ home_banner: r.data.file_url }));
    }

    const fd =
      formDataOrFile instanceof FormData
        ? formDataOrFile
        : (() => {
            const f = new FormData();
            f.append('file', formDataOrFile);
            return f;
          })();

    return api.patch('/admin/settings/home-banner', fd).then(unwrap);
  },

  /**
   * PATCH /api/admin/settings/why-choose-image
   * Uploads the Why Choose Us section image.
   */
  updateWhyChooseImage: (formDataOrFile) => {
    if (USE_MOCK) {
      const file =
        formDataOrFile instanceof FormData
          ? formDataOrFile.get('file') || formDataOrFile.get('image')
          : formDataOrFile;
      return mock
        .uploadMedia(file)
        .then((r) => mock.updateSettings({ why_choose_image: r.data.file_url }));
    }

    const fd =
      formDataOrFile instanceof FormData
        ? formDataOrFile
        : (() => {
            const f = new FormData();
            f.append('file', formDataOrFile);
            return f;
          })();

    return api.patch('/admin/settings/why-choose-image', fd).then(unwrap);
  },

  /**
   * PATCH /api/admin/settings/page-banner/:pageKey
   * Uploads a banner image for a specific page.
   */
  updatePageBanner: (pageKey, formDataOrFile) => {
    if (USE_MOCK) {
      const file =
        formDataOrFile instanceof FormData
          ? formDataOrFile.get('file') || formDataOrFile.get('image')
          : formDataOrFile;
      return mock
        .uploadMedia(file)
        .then((r) => {
          const currentBanners = mock.getSettings()?.data?.page_banners || {};
          currentBanners[pageKey] = r.data.file_url;
          return mock.updateSettings({ page_banners: currentBanners });
        });
    }

    const fd =
      formDataOrFile instanceof FormData
        ? formDataOrFile
        : (() => {
            const f = new FormData();
            f.append('file', formDataOrFile);
            return f;
          })();

    return api.patch(`/admin/settings/page-banner/${pageKey}`, fd).then(unwrap);
  },

  /**
   * PATCH /api/admin/settings/company-profile
   * Uploads a company profile PDF for Contact Us download.
   */
  updateCompanyProfile: (formDataOrFile) => {
    if (USE_MOCK) {
      const file =
        formDataOrFile instanceof FormData
          ? formDataOrFile.get('file') || formDataOrFile.get('document')
          : formDataOrFile;
      return mock
        .uploadMedia(file)
        .then((r) => mock.updateSettings({ company_profile: r.data.file_url }));
    }

    const fd =
      formDataOrFile instanceof FormData
        ? formDataOrFile
        : (() => {
            const f = new FormData();
            f.append('file', formDataOrFile);
            return f;
          })();

    return api.patch('/admin/settings/company-profile', fd).then(unwrap);
  },

  /** Retry / create Google Calendar sync for a consultation booking */
  syncConsultationCalendar: (id) => {
    if (USE_MOCK) {
      return Promise.resolve({
        success: true,
        data: { id, calendarSyncStatus: 'synced' },
      });
    }
    return api.post(`/admin/consultations/${id}/create-calendar`).then(unwrap);
  },

  getConsultation: (id) => {
    if (USE_MOCK) return mock.getById('consultations', id);
    return api
      .get(`/admin/consultations/${id}`)
      .then(unwrap)
      .then((body) => ({
        ...body,
        data: normalizeAdminRow('consultations', body.data),
      }));
  },

  updateConsultationStatus: (id, status) => {
    if (USE_MOCK) return mock.update('consultations', id, { status });
    return api.patch(`/admin/consultations/${id}/status`, { status }).then(unwrap);
  },

  getJobApplication: (id) => {
    if (USE_MOCK) return mock.getById('job-applications', id);
    return api
      .get(`/admin/job-applications/${id}`)
      .then(unwrap)
      .then((body) => ({
        ...body,
        data: normalizeAdminRow('job-applications', body.data),
      }));
  },

  updateJobApplicationStatus: (id, status, payload = {}) => {
    if (USE_MOCK) return mock.update('job-applications', id, { status, ...payload });
    return api
      .patch(`/admin/job-applications/${id}/status`, { status, ...payload })
      .then(unwrap);
  },

  getEnquiry: (id) => {
    if (USE_MOCK) return mock.getById('enquiries', id);
    return api
      .get(`/admin/contact-enquiries/${id}`)
      .then(unwrap)
      .then((body) => ({
        ...body,
        data: normalizeAdminRow('enquiries', body.data),
      }));
  },

  updateEnquiryStatus: (id, status) => {
    if (USE_MOCK) return mock.update('enquiries', id, { status });
    return api.patch(`/admin/contact-enquiries/${id}/status`, { status }).then(unwrap);
  },

  getQuotation: (id) => {
    if (USE_MOCK) return mock.getById('quotation-requests', id);
    return api
      .get(`/admin/quotations/${id}`)
      .then(unwrap)
      .then((body) => ({
        ...body,
        data: normalizeAdminRow('quotation-requests', body.data),
      }));
  },

  updateQuotationStatus: (id, status) => {
    if (USE_MOCK) return mock.update('quotation-requests', id, { status });
    return api.patch(`/admin/quotations/${id}/status`, { status }).then(unwrap);
  },

  getProductRequest: (id) => {
    if (USE_MOCK) return mock.getById('product-requests', id);
    return api
      .get(`/admin/product-requests/${id}`)
      .then(unwrap)
      .then((body) => ({
        ...body,
        data: normalizeAdminRow('product-requests', body.data),
      }));
  },

  updateProductRequestStatus: (id, status) => {
    if (USE_MOCK) return mock.update('product-requests', id, { status });
    return api.patch(`/admin/product-requests/${id}/status`, { status }).then(unwrap);
  },

  patchFeatured: (endpoint, id, isFeatured) => {
    const base = ADMIN_ENDPOINT_MAP[endpoint];
    if (USE_MOCK || !base) return Promise.resolve({ success: true });
    return api.patch(`${base}/${id}/featured`, { isFeatured: !!isFeatured }).then(unwrap);
  },

  getEventRegistrations: (eventId, params) => {
    if (USE_MOCK || !eventId) return Promise.resolve({ success: true, data: [] });
    return api
      .get(`/admin/events/${eventId}/registrations`, { params })
      .then(unwrap)
      .then(withMetaAsPagination);
  },

  getNewsletterStats: () =>
    api.get('/admin/newsletter/stats').then(unwrap),

  getServiceCategories: () =>
    api.get('/admin/service-categories').then(unwrap),

  createAdminServiceCategory: (payload) =>
    api.post('/admin/service-categories', payload).then(unwrap),

  updateServiceCategory: (id, payload) =>
    api.put(`/admin/service-categories/${id}`, payload).then(unwrap),

  deleteServiceCategory: (id) =>
    api.delete(`/admin/service-categories/${id}`).then(unwrap),

  patchServiceCategoryStatus: (id, status) =>
    api
      .patch(`/admin/service-categories/${id}/status`, {
        status,
        isActive: status === 'active',
      })
      .then(unwrap),

  getNewsletterSubscribers: (params) =>
    api
      .get('/admin/newsletter/subscribers', { params })
      .then(unwrap)
      .then(withMetaAsPagination),

  getNewsletterSubscriber: (id) =>
    api.get(`/admin/newsletter/subscribers/${id}`).then(unwrap),

  unsubscribeNewsletterSubscriber: (id) =>
    api.patch(`/admin/newsletter/subscribers/${id}/unsubscribe`).then(unwrap),

  deleteNewsletterSubscriber: (id) =>
    api.delete(`/admin/newsletter/subscribers/${id}`).then(unwrap),

  sendNewsletter: (payload) =>
    api.post('/admin/newsletter/send', payload).then(unwrap),

  getMedia: (params) =>
    safeGet(
      () => mock.getMedia(params),
      () => mock.getMedia(params)
    ),

  getFolders: () =>
    safeGet(
      () => mock.getFolders(),
      () => mock.getFolders()
    ),

  deleteMedia: (id) =>
    safeGet(
      () => mock.remove('media', id),
      () => mock.remove('media', id)
    ),

  crud: (endpoint) => {
    const base = ADMIN_ENDPOINT_MAP[endpoint];
    const supportsStatusPatch = STATUS_PATCH_ENDPOINTS.has(endpoint);

    const normalizeList = (body) => {
      const normalized = withMetaAsPagination(body);
      if (Array.isArray(normalized?.data)) {
        normalized.data = normalized.data.map((row) => {
          try {
            return normalizeAdminRow(endpoint, row);
          } catch (err) {
            console.error(`Failed to normalize ${endpoint} row`, err);
            return row;
          }
        });
      }
      return normalized;
    };

    return {
      getAll: (params) => {
        if (USE_MOCK || !base) return mock.list(endpoint, params);
        return api.get(base, { params }).then(unwrap).then(normalizeList);
      },
      getById: (id) => {
        if (USE_MOCK || !base) return mock.getById(endpoint, id);
        return api.get(`${base}/${id}`).then(unwrap)
          .then((body) => ({ ...body, data: normalizeAdminRow(endpoint, body.data) }));
      },
      create: (data) => {
        if (USE_MOCK || !base) return mock.create(endpoint, data);
        const payload = mapAdminPayload(endpoint, data);
        return api.post(base, payload).then(unwrap);
      },
      update: (id, data) => {
        if (USE_MOCK || !base) return mock.update(endpoint, id, data);
        const payload = mapAdminPayload(endpoint, data);
        return api.put(`${base}/${id}`, payload).then(unwrap);
      },
      patchStatus: (id, status) => {
        if (USE_MOCK || !base) return mock.update(endpoint, id, { status });
        if (endpoint === 'consultants' || endpoint === 'country-managers' || endpoint === 'managers') {
          const isActive = status === 'active' || status === true || status === 'true';
          return api.patch(`${base}/${id}/status`, { isActive }).then(unwrap);
        }
        return api.patch(`${base}/${id}/status`, { status }).then(unwrap);
      },
      getNextStatus: (current) => getNextStatus(endpoint, current),
      supportsStatusPatch,
      delete: (id) => {
        if (USE_MOCK || !base) return mock.remove(endpoint, id);
        return api.delete(`${base}/${id}`).then(unwrap);
      },
    };
  },
};
