import { Router } from 'express';
import { getHealth, getSmtpHealth } from '../controllers/healthController.js';
import authRoutes from './auth.routes.js';
import uploadRoutes, { uploadServeRouter } from './upload.routes.js';
import settingsRoutes from './settings.routes.js';
import adminSettingsRoutes from './adminSettings.routes.js';
import legalPagesRoutes from './legalPages.routes.js';
import adminLegalPagesRoutes from './adminLegalPages.routes.js';
import adminManagersRoutes from './adminManagers.routes.js';
import servicesRoutes from './services.routes.js';
import adminServicesRoutes from './adminServices.routes.js';
import serviceCategoriesRoutes from './serviceCategories.routes.js';
import adminServiceCategoriesRoutes from './adminServiceCategories.routes.js';
import productsRoutes from './products.routes.js';
import adminProductsRoutes from './adminProducts.routes.js';
import caseStudiesRoutes from './caseStudies.routes.js';
import adminCaseStudiesRoutes from './adminCaseStudies.routes.js';
import teamsRoutes from './teams.routes.js';
import adminTeamsRoutes from './adminTeams.routes.js';
import teamMembersRoutes from './teamMembers.routes.js';
import adminTeamMembersRoutes from './adminTeamMembers.routes.js';
import blogsRoutes from './blogs.routes.js';
import adminBlogsRoutes from './adminBlogs.routes.js';
import adminBlogCategoriesRoutes from './adminBlogCategories.routes.js';
import eventsRoutes from './events.routes.js';
import adminEventsRoutes from './adminEvents.routes.js';
import testimonialsRoutes from './testimonials.routes.js';
import adminTestimonialsRoutes from './adminTestimonials.routes.js';
import faqsRoutes from './faqs.routes.js';
import adminFaqsRoutes from './adminFaqs.routes.js';
import directorsRoutes from './directors.routes.js';
import adminDirectorsRoutes from './adminDirectors.routes.js';
import awardsRoutes from './awards.routes.js';
import adminAwardsRoutes from './adminAwards.routes.js';
import partnersRoutes from './partners.routes.js';
import adminPartnersRoutes from './adminPartners.routes.js';
import asrRoutes from './asr.routes.js';
import adminAsrRoutes from './adminAsr.routes.js';
import startupsRoutes from './startups.routes.js';
import adminStartupsRoutes from './adminStartups.routes.js';
import vacanciesRoutes from './vacancies.routes.js';
import adminVacanciesRoutes from './adminVacancies.routes.js';
import jobsRoutes from './jobs.routes.js';
import adminJobApplicationsRoutes from './adminJobApplications.routes.js';
import contactRoutes from './contact.routes.js';
import adminContactEnquiriesRoutes from './adminContactEnquiries.routes.js';
import quotationRequestRoutes from './quotationRequest.routes.js';
import adminQuotationsRoutes from './adminQuotations.routes.js';
import countriesRoutes from './countries.routes.js';
import adminCountriesRoutes from './adminCountries.routes.js';
import adminCountryManagersRoutes from './adminCountryManagers.routes.js';
import consultationsRoutes from './consultations.routes.js';
import adminConsultationsRoutes from './adminConsultations.routes.js';
import productRequestsRoutes from './productRequests.routes.js';
import adminProductRequestsRoutes from './adminProductRequests.routes.js';
import newsletterRoutes from './newsletter.routes.js';
import adminNewsletterRoutes from './adminNewsletter.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = Router();

// Health check
router.get('/health', getHealth);
router.get('/health/smtp', getSmtpHealth);

// Auth & uploads
router.use('/auth', authRoutes);
router.use('/upload', uploadRoutes);
router.use('/uploads', uploadServeRouter);

// Public website settings
router.use('/settings', settingsRoutes);

// Admin-only settings
router.use('/admin/settings', adminSettingsRoutes);

// Legal pages (public + admin)
router.use('/legal-pages', legalPagesRoutes);
router.use('/admin/legal-pages', adminLegalPagesRoutes);
router.use('/admin/managers', adminManagersRoutes);

// Services (public + admin)
router.use('/services', servicesRoutes);
router.use('/admin/services', adminServicesRoutes);
router.use('/service-categories', serviceCategoriesRoutes);
router.use('/admin/service-categories', adminServiceCategoriesRoutes);

// Products (public + admin)
router.use('/products', productsRoutes);
router.use('/admin/products', adminProductsRoutes);

// Case Studies (public + admin)
router.use('/case-studies', caseStudiesRoutes);
router.use('/admin/case-studies', adminCaseStudiesRoutes);

// Teams & Team Members (public + admin)
router.use('/teams', teamsRoutes);
router.use('/admin/teams', adminTeamsRoutes);
router.use('/team-members', teamMembersRoutes);
router.use('/admin/team-members', adminTeamMembersRoutes);

// Blogs (public + admin)
router.use('/blogs', blogsRoutes);
router.use('/admin/blogs', adminBlogsRoutes);
router.use('/admin/blog-categories', adminBlogCategoriesRoutes);

// Events (public + admin)
router.use('/events', eventsRoutes);
router.use('/admin/events', adminEventsRoutes);

// Testimonials (public + admin)
router.use('/testimonials', testimonialsRoutes);
router.use('/admin/testimonials', adminTestimonialsRoutes);

// FAQs (public + admin)
router.use('/faqs', faqsRoutes);
router.use('/admin/faqs', adminFaqsRoutes);

// Directors (public + admin)
router.use('/directors', directorsRoutes);
router.use('/admin/directors', adminDirectorsRoutes);

// Awards (public + admin)
router.use('/awards', awardsRoutes);
router.use('/admin/awards', adminAwardsRoutes);

// Partners (public + admin)
router.use('/partners', partnersRoutes);
router.use('/admin/partners', adminPartnersRoutes);

// AppZ Social Responsibility / ASR (public + admin)
router.use('/asr', asrRoutes);
router.use('/admin/asr', adminAsrRoutes);

router.use('/startups', startupsRoutes);
router.use('/admin/startups', adminStartupsRoutes);

// Vacancies / Careers (public + admin)
router.use('/vacancies', vacanciesRoutes);
router.use('/admin/vacancies', adminVacanciesRoutes);

// Job Applications (public + admin)
router.use('/jobs', jobsRoutes);
router.use('/admin/job-applications', adminJobApplicationsRoutes);

// Contact Enquiries (public + admin)
router.use('/contact', contactRoutes);
router.use('/admin/contact-enquiries', adminContactEnquiriesRoutes);

// Quotation Requests (public + admin)
router.use('/quotation-request', quotationRequestRoutes);
router.use('/admin/quotations', adminQuotationsRoutes);

// Countries & Country Managers (public + admin)
router.use('/countries', countriesRoutes);
router.use('/admin/countries', adminCountriesRoutes);
router.use('/admin/country-managers', adminCountryManagersRoutes);

// Consultation Bookings (public + admin)
router.use('/consultations', consultationsRoutes);
router.use('/admin/consultations', adminConsultationsRoutes);

router.use('/product-requests', productRequestsRoutes);
router.use('/admin/product-requests', adminProductRequestsRoutes);

// Newsletter (public + admin)
router.use('/newsletter', newsletterRoutes);
router.use('/admin/newsletter', adminNewsletterRoutes);

router.use('/dashboard', dashboardRoutes);

export default router;
