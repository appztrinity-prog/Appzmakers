import { Router } from 'express';
import {
  uploadImage,
  uploadDocument,
  uploadResume,
  uploadSrs,
  deleteUploadedFile,
  getUploadedFile,
} from '../controllers/uploadController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { authorize } from '../middlewares/roleMiddleware.js';
import { uploadSingle, requireFile } from '../middlewares/uploadMiddleware.js';
import { ROLES } from '../constants/index.js';

const router = Router();

const adminOnly = [
  authenticate,
  authorize(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CONTENT_MANAGER),
];

router.post(
  '/image',
  ...adminOnly,
  uploadSingle('image'),
  requireFile,
  uploadImage
);

router.post(
  '/document',
  ...adminOnly,
  uploadSingle('document'),
  requireFile,
  uploadDocument
);

router.post(
  '/resume',
  ...adminOnly,
  uploadSingle('resume'),
  requireFile,
  uploadResume
);

router.post(
  '/srs',
  ...adminOnly,
  uploadSingle('srs'),
  requireFile,
  uploadSrs
);

router.delete('/:folder/:filename', ...adminOnly, deleteUploadedFile);

export default router;

export const uploadServeRouter = Router();
uploadServeRouter.get('/:folder/:filename', getUploadedFile);
