/**
 * In-memory mock client.
 *
 * Emulates a REST backend using the seed data in `src/data/mockDb.js`.
 * State is persisted to localStorage so admin CRUD survives page reloads.
 *
 * To switch to a real backend later, replace the calls in
 * `src/api/services.js` with the axios instance from `src/api/axios.js`.
 * Component code does not need to change because response shapes match.
 */

import { seed, mockCredentials } from '../data/mockDb';

const STORAGE_KEY = 'appzmakers_mock_db_v1';
const NETWORK_DELAY = 250;

function loadDb() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge new seeded fields for case studies to prevent local cache stagnation
      if (parsed.case_studies && Array.isArray(parsed.case_studies)) {
        parsed.case_studies = parsed.case_studies.map(cs => {
          const seededCs = seed.case_studies.find(s => s.id === cs.id);
          if (seededCs) {
            return {
              ...seededCs,
              ...cs
            };
          }
          return cs;
        });
      }
      // Ensure newly added CMS collections exist for older localStorage caches
      Object.keys(seed).forEach((key) => {
        if (parsed[key] === undefined) {
          parsed[key] = structuredClone(seed[key]);
        }
      });
      saveDb(parsed);
      return parsed;
    }
  } catch {
    /* ignore corrupted storage */
  }
  const fresh = structuredClone(seed);
  saveDb(fresh);
  return fresh;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    /* storage full / unavailable */
  }
}

let db = loadDb();

export function resetMockDb() {
  db = structuredClone(seed);
  saveDb(db);
}

const delay = (data) =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), NETWORK_DELAY));

// Endpoint slug -> collection key
const collectionMap = {
  services: 'services',
  products: 'products',
  portfolio: 'portfolio',
  'portfolio-categories': 'portfolio_categories',
  'case-studies': 'case_studies',
  team: 'team',
  events: 'events',
  blogs: 'blogs',
  'blog-categories': 'blog_categories',
  testimonials: 'testimonials',
  faqs: 'faqs',
  jobs: 'jobs',
  hero: 'hero',
  'about-content': 'about_content',
  'about-values': 'about_values',
  'about-timeline': 'about_timeline',
  'about-achievements': 'about_achievements',
  about_partners: 'about_partners',
  about_awards: 'about_awards',
  about_gallery: 'about_gallery',
  'about-partners': 'about_partners',
  'about-awards': 'about_awards',
  'about-gallery': 'about_gallery',
  founder: 'founder',
  'founder-timeline': 'founder_timeline',
  'founder-achievements': 'founder_achievements',
  branches: 'branches',
  'footer-links': 'footer_links',
  'trusted-companies': 'trusted_companies',
  statistics: 'statistics',
  'why-choose': 'why_choose',
  'why-choose-features': 'why_choose_features',
  'job-applications': 'job_applications',
  'project-enquiries': 'project_enquiries',
  'quotation-requests': 'quotation_requests',
  consultations: 'consultations',
  newsletter: 'newsletter',
  'event-registrations': 'event_registrations',
  'contact-messages': 'contact_messages',
  'auth/users': 'users',
  users: 'users',
  roles: 'roles',
  media: 'media',
};

const SEARCHABLE = ['title', 'name', 'question', 'email', 'business_name', 'company', 'heading', 'section_key', 'position', 'location', 'industry', 'challenge', 'solution', 'technology', 'technologies'];

function resolveKey(endpoint) {
  const key = collectionMap[endpoint];
  if (!key) throw new Error(`Unknown mock endpoint: ${endpoint}`);
  if (!db[key]) db[key] = [];
  return key;
}

function nextId(list) {
  return list.length ? Math.max(...list.map((i) => i.id || 0)) + 1 : 1;
}

function slugify(text = '') {
  return String(text).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function applyQuery(list, { search, status, featured, category_id, industry, technology, service, year, country, sort_by } = {}) {
  let result = [...list];
  if (search) {
    const q = search.toLowerCase();
    result = result.filter((item) =>
      SEARCHABLE.some((f) => item[f] && String(item[f]).toLowerCase().includes(q))
    );
  }
  if (status) result = result.filter((i) => i.status === status);
  if (featured !== undefined && featured !== '') {
    const f = featured === true || featured === 'true' || featured === 1 ? 1 : 0;
    result = result.filter((i) => (i.is_featured ? 1 : 0) === f);
  }
  if (category_id) result = result.filter((i) => String(i.category_id) === String(category_id));
  
  // Case Studies Custom Filters
  if (industry) {
    result = result.filter((i) => i.industry && i.industry.toLowerCase() === industry.toLowerCase());
  }
  if (technology) {
    result = result.filter((i) => {
      const techStr = (i.technology || i.technologies || '');
      return techStr.toLowerCase().includes(technology.toLowerCase());
    });
  }
  if (service) {
    result = result.filter((i) => i.service && i.service.toLowerCase() === service.toLowerCase());
  }
  if (year) {
    result = result.filter((i) => i.completion_date && i.completion_date.startsWith(year));
  }
  if (country) {
    result = result.filter((i) => i.country && i.country.toLowerCase() === country.toLowerCase());
  }

  // Sorting
  if (sort_by) {
    if (sort_by === 'latest') {
      result.sort((a, b) => new Date(b.completion_date || 0) - new Date(a.completion_date || 0));
    } else if (sort_by === 'oldest') {
      result.sort((a, b) => new Date(a.completion_date || 0) - new Date(b.completion_date || 0));
    } else if (sort_by === 'title_asc') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (sort_by === 'title_desc') {
      result.sort((a, b) => (b.title || '').localeCompare(a.title || ''));
    } else if (sort_by === 'team_size') {
      result.sort((a, b) => (parseInt(b.team_size, 10) || 0) - (parseInt(a.team_size, 10) || 0));
    }
  } else {
    result.sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0) || (b.id ?? 0) - (a.id ?? 0));
  }

  return result;
}

function paginate(list, page = 1, limit = 10) {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.max(1, parseInt(limit, 10) || 10);
  const total = list.length;
  const start = (p - 1) * l;
  return {
    data: list.slice(start, start + l),
    pagination: {
      total,
      page: p,
      limit: l,
      totalPages: Math.ceil(total / l) || 1,
      hasNext: p * l < total,
      hasPrev: p > 1,
    },
  };
}

export const mock = {
  // ---- Generic collection helpers ----
  list(endpoint, params = {}) {
    const key = resolveKey(endpoint);
    const filtered = applyQuery(db[key], params);
    return delay(paginate(filtered, params.page, params.limit || 10));
  },

  listAll(endpoint, params = {}) {
    const key = resolveKey(endpoint);
    const filtered = applyQuery(db[key], params);
    return delay({ data: filtered });
  },

  getActive(endpoint, params = {}) {
    const key = resolveKey(endpoint);
    const filtered = applyQuery(db[key], { ...params }).filter(
      (i) => i.status === undefined || i.status === 'active' || i.status === 'published' || i.status === 'upcoming' || i.status === 'past'
    );
    return delay({ data: filtered });
  },

  getById(endpoint, id) {
    const key = resolveKey(endpoint);
    const item = db[key].find((i) => String(i.id) === String(id)) || null;
    return delay({ data: item });
  },

  getBySlug(endpoint, slug) {
    const key = resolveKey(endpoint);
    const item = db[key].find((i) => i.slug === slug) || null;
    return delay({ data: item });
  },

  create(endpoint, payload) {
    const key = resolveKey(endpoint);
    const item = { ...payload, id: nextId(db[key]), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    if (item.title && !item.slug) item.slug = slugify(item.title);
    if (item.name && !item.slug && ['team', 'products', 'portfolio'].includes(endpoint)) item.slug = slugify(item.name);
    db[key].unshift(item);
    saveDb(db);
    return delay({ success: true, data: item, message: 'Created successfully' });
  },

  update(endpoint, id, payload) {
    const key = resolveKey(endpoint);
    const idx = db[key].findIndex((i) => String(i.id) === String(id));
    if (idx === -1) return delay({ success: false, message: 'Not found' });
    db[key][idx] = { ...db[key][idx], ...payload, updated_at: new Date().toISOString() };
    saveDb(db);
    return delay({ success: true, data: db[key][idx], message: 'Updated successfully' });
  },

  remove(endpoint, id) {
    const key = resolveKey(endpoint);
    db[key] = db[key].filter((i) => String(i.id) !== String(id));
    saveDb(db);
    return delay({ success: true, message: 'Deleted successfully' });
  },

  // ---- Raw collection access (for aggregated endpoints) ----
  raw(key) {
    return db[key] || [];
  },

  // ---- Settings ----
  getSettings() {
    return delay({ data: db.settings });
  },

  updateSettings(payload) {
    db.settings = { ...db.settings, ...payload };
    saveDb(db);
    return delay({ success: true, data: db.settings, message: 'Settings saved' });
  },

  getSeo() {
    return delay({ data: db.seo });
  },

  getFooter() {
    return delay({ data: db.footer });
  },

  updateFooter(payload) {
    db.footer = { ...db.footer, ...payload };
    saveDb(db);
    return delay({ success: true, message: 'Footer updated' });
  },

  // ---- Auth ----
  login({ email, password }) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedPassword = String(password || '').trim();
    if (
      normalizedEmail === mockCredentials.email &&
      (normalizedPassword === mockCredentials.password || normalizedPassword === 'Admin@12345')
    ) {
      return delay({ success: true, data: { token: mockCredentials.token, user: mockCredentials.user } });
    }
    return new Promise((_, reject) =>
      setTimeout(() => reject({ response: { status: 401, data: { message: 'Invalid credentials' } } }), NETWORK_DELAY)
    );
  },

  profile() {
    return delay({ success: true, data: mockCredentials.user });
  },

  // ---- Media ----
  uploadMedia(file) {
    const item = {
      id: nextId(db.media),
      folder_id: 1,
      file_name: file?.name || 'upload',
      original_name: file?.name || 'upload',
      file_url: file ? URL.createObjectURL(file) : '#',
      file_type: file?.type?.startsWith('video') ? 'video' : file?.type?.includes('pdf') ? 'document' : 'image',
      mime_type: file?.type || 'image/png',
      file_size: file?.size || 0,
      alt_text: file?.name || '',
      created_at: new Date().toISOString(),
    };
    db.media.unshift(item);
    saveDb(db);
    return delay({ success: true, data: item });
  },

  getMedia(params = {}) {
    let list = [...db.media];
    if (params.file_type) list = list.filter((m) => m.file_type === params.file_type);
    if (params.folder_id) list = list.filter((m) => String(m.folder_id) === String(params.folder_id));
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter((m) => m.original_name?.toLowerCase().includes(q));
    }
    return delay(paginate(list, params.page, params.limit || 20));
  },

  getFolders() {
    return delay({ data: db.media_folders });
  },
};
