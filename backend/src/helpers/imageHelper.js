import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import sharp from 'sharp';
import { env } from '../config/env.js';
import { AppError } from './AppError.js';
import {
  HTTP_STATUS,
  UPLOAD_MESSAGES,
} from '../constants/index.js';
import {
  generateUniqueFilename,
  sanitizeFilename,
} from '../utils/fileValidator.js';
import logger from '../utils/logger.js';

export { generateUniqueFilename };

const DEFAULT_MAX_WIDTH = 1920;
const DEFAULT_QUALITY = 80;

/**
 * Absolute path to the uploads root directory.
 */
export const getUploadsRoot = () =>
  path.resolve(process.cwd(), env.uploadPath);

/**
 * Absolute path for a folder under uploads/.
 */
export const getFolderPath = (folder) =>
  path.join(getUploadsRoot(), folder);

/**
 * Ensure a directory exists (mkdir -p).
 */
export const ensureDir = async (dirPath) => {
  await fs.mkdir(dirPath, { recursive: true });
};

/**
 * Check whether a file exists on disk.
 */
export const fileExists = async (filePath) => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

/**
 * Build a public URL for a stored file.
 * @example /uploads/services/service-17245698.webp
 */
export const buildFileUrl = (folder, fileName) =>
  `/uploads/${folder}/${fileName}`;

/**
 * Resolve a safe absolute path for folder + filename.
 * Throws if path escapes the uploads root (path traversal).
 */
export const resolveSafePath = (folder, fileName) => {
  const root = getUploadsRoot();
  const safeName = path.basename(fileName);
  const resolved = path.resolve(root, folder, safeName);

  if (!resolved.startsWith(root + path.sep) && resolved !== root) {
    throw new AppError(UPLOAD_MESSAGES.INVALID_FOLDER, HTTP_STATUS.BAD_REQUEST);
  }

  return resolved;
};

/**
 * Delete a file from disk if it exists.
 * Accepts absolute path or folder + filename.
 */
export const deleteFile = async (filePathOrFolder, fileName) => {
  try {
    const target =
      fileName !== undefined
        ? resolveSafePath(filePathOrFolder, fileName)
        : filePathOrFolder;

    if (await fileExists(target)) {
      await fs.unlink(target);
      return true;
    }
    return false;
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.error('Failed to delete file:', error.message);
    return false;
  }
};

/**
 * Process an image buffer with Sharp:
 * resize, compress, convert to WebP, strip metadata, keep aspect ratio.
 * SVG files are saved as-is (Sharp does not rasterize SVG by default here).
 */
export const processImageBuffer = async (
  buffer,
  {
    prefix = 'image',
    folder = 'images',
    maxWidth = DEFAULT_MAX_WIDTH,
    quality = DEFAULT_QUALITY,
    isSvg = false,
  } = {}
) => {
  const destDir = getFolderPath(folder);
  await ensureDir(destDir);

  if (isSvg) {
    const fileName = generateUniqueFilename(prefix, '.svg');
    const destPath = path.join(destDir, fileName);
    await fs.writeFile(destPath, buffer);
    const stats = await fs.stat(destPath);

    return {
      fileName,
      filePath: destPath,
      mimeType: 'image/svg+xml',
      size: stats.size,
      extension: '.svg',
      url: buildFileUrl(folder, fileName),
    };
  }

  try {
    const fileName = generateUniqueFilename(prefix, '.webp');
    const destPath = path.join(destDir, fileName);

    // Resize, convert to WebP, strip metadata (Sharp strips EXIF by default)
    const { data, info } = await sharp(buffer)
      .rotate()
      .resize({
        width: maxWidth,
        height: maxWidth,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality })
      .toBuffer({ resolveWithObject: true });

    await fs.writeFile(destPath, data);

    return {
      fileName,
      filePath: destPath,
      mimeType: 'image/webp',
      size: info.size,
      extension: '.webp',
      url: buildFileUrl(folder, fileName),
    };
  } catch (error) {
    logger.error('Sharp processing error:', error.message);
    throw new AppError(
      UPLOAD_MESSAGES.PROCESSING_ERROR,
      HTTP_STATUS.BAD_REQUEST
    );
  }
};

/**
 * Save a non-image document buffer/file to disk.
 */
export const saveDocumentFile = async (
  file,
  {
    prefix = 'document',
    folder = 'documents',
  } = {}
) => {
  const destDir = getFolderPath(folder);
  await ensureDir(destDir);

  const ext = path.extname(file.originalname || '').toLowerCase();
  const fileName = generateUniqueFilename(prefix, ext);
  const destPath = path.join(destDir, fileName);

  try {
    if (file.buffer) {
      await fs.writeFile(destPath, file.buffer);
    } else if (file.path) {
      await fs.rename(file.path, destPath);
    } else {
      throw new Error('No file data available');
    }

    const stats = await fs.stat(destPath);

    return {
      fileName,
      filePath: destPath,
      mimeType: file.mimetype,
      size: stats.size,
      extension: ext,
      originalName: sanitizeFilename(file.originalname),
      url: buildFileUrl(folder, fileName),
    };
  } catch (error) {
    logger.error('Disk write error:', error.message);
    // Clean up temp file if rename failed mid-way
    if (file.path && fsSync.existsSync(file.path)) {
      try {
        await fs.unlink(file.path);
      } catch {
        /* ignore */
      }
    }
    throw new AppError(UPLOAD_MESSAGES.DISK_ERROR, HTTP_STATUS.INTERNAL_SERVER);
  }
};

export default {
  getUploadsRoot,
  getFolderPath,
  ensureDir,
  fileExists,
  buildFileUrl,
  resolveSafePath,
  deleteFile,
  processImageBuffer,
  saveDocumentFile,
  generateUniqueFilename,
};
