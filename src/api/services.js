/**
 * Service layer.
 *
 * Currently backed by the in-memory mock client (`src/services/mockClient.js`).
 * Every function returns the same `{ success, data, pagination? }` shape a REST
 * API would return, so switching `USE_MOCK` to `false` and implementing the
 * axios branch is the only change needed to connect a real backend later.
 */

import api from './axios';
import { mock } from '../services/mockClient';

// Flip to false once a real backend is available.
export const USE_MOCK = true;

function fromFormData(data) {
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    const obj = {};
    data.forEach((value, key) => { obj[key] = value; });
    return obj;
  }
  return data;
}

export const homeApi = {
  getHomeData: () => {
    if (!USE_MOCK) return api.get('/home').then((r) => r.data);
    const active = (arr, extra = () => true) =>
      mock.raw(arr).filter((i) => (i.status === undefined || ['active', 'published', 'upcoming'].includes(i.status)) && extra(i));
    return Promise.resolve({
      success: true,
      data: {
        hero: mock.raw('hero').find((h) => h.is_active) || mock.raw('hero')[0] || null,
        badges: [...mock.raw('hero_badges')].sort((a, b) => a.display_order - b.display_order),
        trustedCompanies: active('trusted_companies'),
        services: active('services').slice(0, 6),
        statistics: [...mock.raw('statistics')].sort((a, b) => a.display_order - b.display_order),
        portfolio: active('portfolio', (i) => i.is_featured).slice(0, 8),
        products: active('products').slice(0, 6),
        whyChoose: mock.raw('why_choose').find((w) => w.is_active) || mock.raw('why_choose')[0] || null,
        whyChooseFeatures: [...mock.raw('why_choose_features')].sort((a, b) => a.display_order - b.display_order),
        caseStudies: active('case_studies').slice(0, 6),
        team: active('team', (i) => i.is_featured).slice(0, 4),
        events: mock.raw('events').filter((e) => e.status === 'upcoming').slice(0, 4),
        testimonials: active('testimonials').slice(0, 6),
        faqs: active('faqs').slice(0, 8),
        jobs: active('jobs').slice(0, 4),
        blogs: mock.raw('blogs').filter((b) => b.status === 'published').slice(0, 4),
        footer: mock.raw('footer') || null,
        settings: mock.raw('settings'),
      },
    });
  },
  getFooter: () => {
    if (!USE_MOCK) return api.get('/footer').then((r) => r.data);
    const links = mock.raw('footer_links').filter((l) => l.status === 'active');
    const grouped = {};
    links.forEach((l) => {
      if (!grouped[l.link_group]) grouped[l.link_group] = [];
      grouped[l.link_group].push(l);
    });
    return Promise.resolve({ success: true, data: { footer: mock.raw('footer'), links: grouped } });
  },
  getSettings: () => (USE_MOCK ? mock.getSettings() : api.get('/settings').then((r) => r.data)),
  getAbout: () => {
    if (!USE_MOCK) return api.get('/about').then((r) => r.data);
    const sections = {};
    mock.raw('about_content').forEach((c) => { sections[c.section_key] = c; });
    const active = (list) => [...(list || [])]
      .filter((i) => i.status !== 'inactive')
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    return Promise.resolve({
      success: true,
      data: {
        sections,
        values: active(mock.raw('about_values')),
        timeline: active(mock.raw('about_timeline')),
        achievements: active(mock.raw('about_achievements')),
        managementTeam: mock.raw('team').filter((t) => t.status === 'active'),
        boardOfDirectors: active(mock.raw('board_of_directors')),
        team: active(mock.raw('about_team')),
        awards: active(mock.raw('about_awards')),
        gallery: active(mock.raw('about_gallery')),
        branches: active(mock.raw('branches')),
        testimonials: mock.raw('testimonials')
          .filter((t) => t.status === 'active')
          .sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
      },
    });
  },
  getFounder: () => {
    if (!USE_MOCK) return api.get('/founder').then((r) => r.data);
    return Promise.resolve({
      success: true,
      data: {
        founder: mock.raw('founder')[0] || null,
        timeline: [...mock.raw('founder_timeline')].sort((a, b) => a.display_order - b.display_order),
        achievements: [...mock.raw('founder_achievements')].sort((a, b) => a.display_order - b.display_order),
      },
    });
  },
  getContactSettings: () => (USE_MOCK ? mock.getSettings() : api.get('/contact-settings').then((r) => r.data)),
  getSeo: (slug) => {
    if (!USE_MOCK) return api.get(`/seo/${slug}`).then((r) => r.data);
    return Promise.resolve({ success: true, data: mock.raw('seo').find((s) => s.page_slug === slug) || null });
  },
};

function submit(collection, data) {
  if (!USE_MOCK) return api.post(`/${collection}`, fromFormData(data)).then((r) => r.data);
  return mock.create(collection, fromFormData(data));
}

export const publicApi = {
  getServices: (params) => (USE_MOCK ? mock.getActive('services', params) : api.get('/services/public', { params }).then((r) => r.data)),
  getService: (slug) => {
    if (!USE_MOCK) return api.get(`/services/${slug}`).then((r) => r.data);
    const service = mock.raw('services').find((s) => s.slug === slug);
    if (!service) return Promise.resolve({ success: true, data: null });
    return Promise.resolve({
      success: true,
      data: {
        ...service,
        features: mock.raw('service_features').filter((f) => f.service_id === service.id),
        technologies: mock.raw('service_technologies').filter((t) => t.service_id === service.id),
        faqs: mock.raw('service_faqs').filter((f) => f.service_id === service.id),
        relatedServices: mock.raw('services').filter((s) => s.id !== service.id && s.status === 'active').slice(0, 4),
      },
    });
  },
  getProducts: (params) => (USE_MOCK ? mock.getActive('products', params) : api.get('/products/public', { params }).then((r) => r.data)),
  getProduct: (slug) => {
    if (!USE_MOCK) return api.get(`/products/${slug}`).then((r) => r.data);
    const product = mock.raw('products').find((p) => p.slug === slug);
    if (!product) return Promise.resolve({ success: true, data: null });
    return Promise.resolve({
      success: true,
      data: {
        ...product,
        features: mock.raw('product_features').filter((f) => f.product_id === product.id),
        screenshots: mock.raw('product_screenshots').filter((s) => s.product_id === product.id),
      },
    });
  },
  getPortfolio: (params) => (USE_MOCK ? mock.getActive('portfolio', params) : api.get('/portfolio/public', { params }).then((r) => r.data)),
  getPortfolioItem: (slug) => {
    if (!USE_MOCK) return api.get(`/portfolio/${slug}`).then((r) => r.data);
    const item = mock.raw('portfolio').find((p) => p.slug === slug);
    if (!item) return Promise.resolve({ success: true, data: null });
    return Promise.resolve({
      success: true,
      data: {
        ...item,
        gallery: mock.raw('portfolio_gallery').filter((g) => g.portfolio_id === item.id),
        category: mock.raw('portfolio_categories').find((c) => c.id === item.category_id) || null,
      },
    });
  },
  getPortfolioCategories: () => (USE_MOCK ? mock.listAll('portfolio-categories') : api.get('/portfolio-categories/public').then((r) => r.data)),
  getCaseStudies: (params) => (USE_MOCK ? mock.getActive('case-studies', params) : api.get('/case-studies/public', { params }).then((r) => r.data)),
  getFeaturedCaseStudy: () => {
    if (!USE_MOCK) return api.get('/case-studies/featured').then((r) => r.data);
    const cs = mock.raw('case_studies').find((c) => (c.is_featured === 1 || c.is_featured === '1') && c.status === 'published') || mock.raw('case_studies').find((c) => c.status === 'published');
    return Promise.resolve({ success: true, data: cs || null });
  },
  getCaseStudy: (slug) => {
    if (!USE_MOCK) return api.get(`/case-studies/${slug}`).then((r) => r.data);
    const cs = mock.raw('case_studies').find((c) => c.slug === slug);
    if (!cs) return Promise.resolve({ success: true, data: null });
    
    // Parse gallery images (can be from nested relation or comma-separated string)
    let gallery = [];
    if (cs.gallery_images) {
      const list = typeof cs.gallery_images === 'string'
        ? cs.gallery_images.split(',').map((x) => x.trim()).filter(Boolean)
        : cs.gallery_images;
      gallery = list.map((url, idx) => ({ id: idx, image_url: url }));
    } else {
      gallery = mock.raw('case_study_gallery').filter((g) => g.case_study_id === cs.id);
    }
    return Promise.resolve({ success: true, data: { ...cs, gallery } });
  },
  getTeam: (params) => (USE_MOCK ? mock.getActive('team', params) : api.get('/team/public', { params }).then((r) => r.data)),
  getTeamMember: (slug) => (USE_MOCK ? mock.getBySlug('team', slug) : api.get(`/team/${slug}`).then((r) => r.data)),
  getEvents: (params) => (USE_MOCK ? mock.getActive('events', params) : api.get('/events/public', { params }).then((r) => r.data)),
  getEvent: (slug) => (USE_MOCK ? mock.getBySlug('events', slug) : api.get(`/events/${slug}`).then((r) => r.data)),
  getBlogs: (params) => (USE_MOCK ? mock.getActive('blogs', params) : api.get('/blogs/public', { params }).then((r) => r.data)),
  getBlog: (slug) => {
    if (!USE_MOCK) return api.get(`/blogs/${slug}`).then((r) => r.data);
    const blog = mock.raw('blogs').find((b) => b.slug === slug);
    if (!blog) return Promise.resolve({ success: true, data: null });
    return Promise.resolve({
      success: true,
      data: {
        ...blog,
        category: mock.raw('blog_categories').find((c) => c.id === blog.category_id) || null,
        relatedPosts: mock.raw('blogs').filter((b) => b.id !== blog.id && b.category_id === blog.category_id && b.status === 'published').slice(0, 3),
      },
    });
  },
  getBlogCategories: () => (USE_MOCK ? mock.listAll('blog-categories') : api.get('/blog-categories/public').then((r) => r.data)),
  getJobs: (params) => (USE_MOCK ? mock.getActive('jobs', params) : api.get('/jobs/public', { params }).then((r) => r.data)),
  getJob: (slug) => (USE_MOCK ? mock.getBySlug('jobs', slug) : api.get(`/jobs/${slug}`).then((r) => r.data)),
  getFaqs: () => (USE_MOCK ? mock.getActive('faqs') : api.get('/faqs/public').then((r) => r.data)),
  getFeaturedFaqs: () => {
    if (!USE_MOCK) return api.get('/faqs/featured').then((r) => r.data);
    const faqs = mock.raw('faqs').filter((f) => f.is_featured === 1 && f.status === 'active');
    return Promise.resolve({ success: true, data: faqs.slice(0, 5) });
  },
  getFaqCategories: () => (USE_MOCK ? mock.listAll('faq-categories') : api.get('/faq-categories/public').then((r) => r.data)),
  getTestimonials: () => (USE_MOCK ? mock.getActive('testimonials') : api.get('/testimonials/public').then((r) => r.data)),
  getBranches: () => (USE_MOCK ? mock.getActive('branches') : api.get('/branches/public').then((r) => r.data)),
  submitConsultation: (data) => submit('consultations', data),
  submitNewsletter: (data) => submit('newsletter', data),
  submitContact: (data) => submit('contact-messages', data),
  submitProjectEnquiry: (data) => submit('project-enquiries', data),
  submitQuotation: (data) => submit('quotation-requests', data),
  submitJobApplication: (data) => submit('job-applications', data),
  submitEventRegistration: (data) => submit('event-registrations', data),
};

export const authApi = {
  login: (data) => (USE_MOCK ? mock.login(data) : api.post('/auth/login', data).then((r) => r.data)),
  getProfile: () => (USE_MOCK ? mock.profile() : api.get('/auth/profile').then((r) => r.data)),
  updateProfile: (data) => (USE_MOCK ? Promise.resolve({ success: true, data }) : api.put('/auth/profile', data).then((r) => r.data)),
  changePassword: (data) => (USE_MOCK ? Promise.resolve({ success: true }) : api.put('/auth/change-password', data).then((r) => r.data)),
};

export const adminApi = {
  getDashboard: () => {
    if (!USE_MOCK) return api.get('/dashboard/stats').then((r) => r.data);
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
        monthlyEnquiries: [
          { month: '2026-02', count: 4 },
          { month: '2026-03', count: 7 },
          { month: '2026-04', count: 5 },
          { month: '2026-05', count: 9 },
          { month: '2026-06', count: 6 },
          { month: '2026-07', count: 3 },
        ],
      },
    });
  },
  getSettings: () => (USE_MOCK ? mock.getSettings() : api.get('/settings').then((r) => r.data)),
  updateSettings: (data) => (USE_MOCK ? mock.updateSettings(data) : api.put('/settings', data).then((r) => r.data)),
  getSeo: () => (USE_MOCK ? mock.getSeo() : api.get('/admin/seo').then((r) => r.data)),
  updateSeo: (data) => (USE_MOCK ? Promise.resolve({ success: true }) : api.put('/admin/seo', data).then((r) => r.data)),
  getFooter: () => (USE_MOCK ? mock.getFooter() : api.get('/admin/footer').then((r) => r.data)),
  updateFooter: (data) => (USE_MOCK ? mock.updateFooter(data) : api.put('/admin/footer', data).then((r) => r.data)),
  uploadMedia: (formData) => {
    if (!USE_MOCK) return api.post('/media/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
    const file = formData instanceof FormData ? formData.get('file') : formData;
    return mock.uploadMedia(file);
  },
  getMedia: (params) => (USE_MOCK ? mock.getMedia(params) : api.get('/media', { params }).then((r) => r.data)),
  getFolders: () => (USE_MOCK ? mock.getFolders() : api.get('/media/folders').then((r) => r.data)),
  deleteMedia: (id) => (USE_MOCK ? mock.remove('media', id) : api.delete(`/media/${id}`).then((r) => r.data)),
  crud: (endpoint) => ({
    getAll: (params) => (USE_MOCK ? mock.list(endpoint, params) : api.get(`/${endpoint}`, { params }).then((r) => r.data)),
    getById: (id) => (USE_MOCK ? mock.getById(endpoint, id) : api.get(`/${endpoint}/${id}`).then((r) => r.data)),
    create: (data) => (USE_MOCK ? mock.create(endpoint, data) : api.post(`/${endpoint}`, data).then((r) => r.data)),
    update: (id, data) => (USE_MOCK ? mock.update(endpoint, id, data) : api.put(`/${endpoint}/${id}`, data).then((r) => r.data)),
    delete: (id) => (USE_MOCK ? mock.remove(endpoint, id) : api.delete(`/${endpoint}/${id}`).then((r) => r.data)),
  }),
};
