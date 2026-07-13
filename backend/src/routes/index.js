import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
import authRoutes from './auth.routes.js';
import uploadRoutes, { uploadServeRouter } from './upload.routes.js';
import settingsRoutes from './settings.routes.js';
import adminSettingsRoutes from './adminSettings.routes.js';
import servicesRoutes from './services.routes.js';
import adminServicesRoutes from './adminServices.routes.js';
import productsRoutes from './products.routes.js';
import caseStudiesRoutes from './caseStudies.routes.js';
import teamRoutes from './team.routes.js';
import blogsRoutes from './blogs.routes.js';
import eventsRoutes from './events.routes.js';
import testimonialsRoutes from './testimonials.routes.js';
import careersRoutes from './careers.routes.js';
import consultationsRoutes from './consultations.routes.js';
import quotationsRoutes from './quotations.routes.js';
import contactRoutes from './contact.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = Router();

// Health check
router.get('/health', getHealth);

// Auth & uploads
router.use('/auth', authRoutes);
router.use('/upload', uploadRoutes);
router.use('/uploads', uploadServeRouter);

// Public website settings
router.use('/settings', settingsRoutes);

// Admin-only settings
router.use('/admin/settings', adminSettingsRoutes);

// Services (public + admin)
router.use('/services', servicesRoutes);
router.use('/admin/services', adminServicesRoutes);

// Module routes (stubs — business logic added in later prompts)
router.use('/products', productsRoutes);
router.use('/case-studies', caseStudiesRoutes);
router.use('/team', teamRoutes);
router.use('/blogs', blogsRoutes);
router.use('/events', eventsRoutes);
router.use('/testimonials', testimonialsRoutes);
router.use('/careers', careersRoutes);
router.use('/consultations', consultationsRoutes);
router.use('/quotations', quotationsRoutes);
router.use('/contact', contactRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
