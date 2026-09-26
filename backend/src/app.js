import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import { env } from './config/env.js';
import { corsOptions } from './config/cors.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { globalRateLimiter } from './middlewares/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middlewares/errorMiddleware.js';
import routes from './routes/index.js';
import logger from './utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust proxy (for rate limiting behind reverse proxies)
app.set('trust proxy', 1);

// Security — allow cross-origin loading of uploaded static assets
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors(corsOptions));

// Request parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Logging
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', { stream: logger.stream }));
}
app.use(requestLogger);

// Static uploads — publicly readable URLs: /uploads/{folder}/{filename}
// Served before the API rate limiter so images do not consume the request budget.
const uploadsAbsolutePath = path.join(__dirname, '..', env.uploadPath);
app.use(
  '/uploads',
  express.static(uploadsAbsolutePath, {
    maxAge: env.isProduction ? '7d' : 0,
    fallthrough: true,
    index: false,
  })
);

// Rate limiting applies to API routes only.
app.use('/api', globalRateLimiter);

// API routes
app.use('/api', routes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;
