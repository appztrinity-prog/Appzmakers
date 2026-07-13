import path from 'path';
import uploadService from '../services/uploadService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, UPLOAD_MESSAGES, UPLOAD_FOLDERS } from '../constants/index.js';

/**
 * POST /api/upload/image
 * multipart field: file
 * optional body/query: folder, prefix, replaceFile
 */
export const uploadImage = asyncHandler(async (req, res) => {
  const folder =
    req.body?.folder || req.query?.folder || UPLOAD_FOLDERS.IMAGES;
  const prefix = req.body?.prefix || req.query?.prefix;
  const replaceFile = req.body?.replaceFile || req.query?.replaceFile;

  const data = await uploadService.uploadImage(req.file, {
    folder,
    prefix,
    replaceFile,
  });

  return successResponse(res, {
    message: UPLOAD_MESSAGES.UPLOADED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

/**
 * POST /api/upload/document
 */
export const uploadDocument = asyncHandler(async (req, res) => {
  const data = await uploadService.uploadDocument(req.file, {
    prefix: req.body?.prefix || req.query?.prefix,
    replaceFile: req.body?.replaceFile || req.query?.replaceFile,
  });

  return successResponse(res, {
    message: UPLOAD_MESSAGES.UPLOADED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

/**
 * POST /api/upload/resume
 */
export const uploadResume = asyncHandler(async (req, res) => {
  const data = await uploadService.uploadResume(req.file, {
    prefix: req.body?.prefix || req.query?.prefix,
    replaceFile: req.body?.replaceFile || req.query?.replaceFile,
  });

  return successResponse(res, {
    message: UPLOAD_MESSAGES.UPLOADED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

/**
 * POST /api/upload/srs
 */
export const uploadSrs = asyncHandler(async (req, res) => {
  const data = await uploadService.uploadSrs(req.file, {
    folder: req.body?.folder || req.query?.folder || UPLOAD_FOLDERS.SRS,
    prefix: req.body?.prefix || req.query?.prefix,
    replaceFile: req.body?.replaceFile || req.query?.replaceFile,
  });

  return successResponse(res, {
    message: UPLOAD_MESSAGES.UPLOADED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

/**
 * DELETE /api/upload/:folder/:filename
 */
export const deleteUploadedFile = asyncHandler(async (req, res) => {
  const { folder, filename } = req.params;
  const data = await uploadService.removeFile(folder, filename);

  return successResponse(res, {
    message: UPLOAD_MESSAGES.DELETED,
    data,
  });
});

/**
 * GET /api/uploads/:folder/:filename
 * Streams the file (or redirects to static URL).
 */
export const getUploadedFile = asyncHandler(async (req, res) => {
  const { folder, filename } = req.params;
  const info = await uploadService.getFileInfo(folder, filename);

  return res.sendFile(path.resolve(info.absolutePath));
});

export default {
  uploadImage,
  uploadDocument,
  uploadResume,
  uploadSrs,
  deleteUploadedFile,
  getUploadedFile,
};
