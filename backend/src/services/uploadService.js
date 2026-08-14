import path from 'path';
import {
  processImageBuffer,
  saveDocumentFile,
  deleteFile,
  fileExists,
  resolveSafePath,
  buildFileUrl,
  getFolderPath,
  ensureDir,
} from '../helpers/imageHelper.js';
import {
  validateImage,
  validateDocument,
  validateResume,
  validateEnquiryAttachment,
  validateSrs,
  validateFolder,
  sanitizeFilename,
} from '../utils/fileValidator.js';
import { AppError } from '../helpers/AppError.js';
import {
  HTTP_STATUS,
  UPLOAD_FOLDERS,
  UPLOAD_MESSAGES,
  IMAGE_FOLDERS,
} from '../constants/index.js';

/**
 * Format a consistent upload response payload.
 */
const formatUploadResult = ({
  fileName,
  originalName,
  mimeType,
  size,
  extension,
  url,
}) => ({
  fileName,
  originalName,
  mimeType,
  size,
  extension,
  url,
});

class UploadService {
  /**
   * Upload and process an image (Sharp → WebP).
   * @param {Express.Multer.File} file
   * @param {{ folder?: string, prefix?: string, replaceFile?: string }} options
   */
  async uploadImage(file, options = {}) {
    if (!file) {
      throw new AppError(UPLOAD_MESSAGES.NO_FILE, HTTP_STATUS.BAD_REQUEST);
    }

    const validation = validateImage(file);
    if (!validation.valid) {
      throw new AppError(validation.message, HTTP_STATUS.BAD_REQUEST);
    }

    const folderCheck = validateFolder(
      options.folder || UPLOAD_FOLDERS.IMAGES,
      { imageOnly: true }
    );

    if (!folderCheck.valid) {
      throw new AppError(folderCheck.message, HTTP_STATUS.BAD_REQUEST);
    }

    const folder = folderCheck.folder;
    const prefix = options.prefix || folder.replace(/s$/, '') || 'image';
    const isSvg = file.mimetype === 'image/svg+xml';

    await ensureDir(getFolderPath(folder));

    const processed = await processImageBuffer(file.buffer, {
      prefix,
      folder,
      isSvg,
    });

    // Delete old file when replacing
    if (options.replaceFile) {
      await deleteFile(folder, path.basename(options.replaceFile));
    }

    return formatUploadResult({
      fileName: processed.fileName,
      originalName: sanitizeFilename(file.originalname),
      mimeType: processed.mimeType,
      size: processed.size,
      extension: processed.extension,
      url: processed.url,
    });
  }

  /**
   * Format result from a Multer disk-stored file (already on disk).
   */
  #fromDiskFile(file, folder) {
    return formatUploadResult({
      fileName: file.filename,
      originalName: sanitizeFilename(file.originalname),
      mimeType: file.mimetype,
      size: file.size,
      extension: path.extname(file.filename || file.originalname).toLowerCase(),
      url: buildFileUrl(folder, file.filename),
    });
  }

  /**
   * Upload a general document (PDF/DOC/DOCX).
   */
  async uploadDocument(file, options = {}) {
    if (!file) {
      throw new AppError(UPLOAD_MESSAGES.NO_FILE, HTTP_STATUS.BAD_REQUEST);
    }

    const validation = validateDocument(file);
    if (!validation.valid) {
      throw new AppError(validation.message, HTTP_STATUS.BAD_REQUEST);
    }

    const folder = UPLOAD_FOLDERS.DOCUMENTS;
    let result;

    if (file.path && file.filename) {
      result = this.#fromDiskFile(file, folder);
    } else {
      result = formatUploadResult(
        await saveDocumentFile(file, {
          prefix: options.prefix || 'document',
          folder,
        })
      );
    }

    if (options.replaceFile) {
      await deleteFile(folder, path.basename(options.replaceFile));
    }

    return result;
  }

  /**
   * Upload a resume.
   */
  async uploadResume(file, options = {}) {
    if (!file) {
      throw new AppError(UPLOAD_MESSAGES.NO_FILE, HTTP_STATUS.BAD_REQUEST);
    }

    const validation = validateResume(file);
    if (!validation.valid) {
      throw new AppError(validation.message, HTTP_STATUS.BAD_REQUEST);
    }

    const folder = UPLOAD_FOLDERS.RESUMES;
    let result;

    if (file.path && file.filename) {
      result = this.#fromDiskFile(file, folder);
    } else {
      result = formatUploadResult(
        await saveDocumentFile(file, {
          prefix: options.prefix || 'resume',
          folder,
        })
      );
    }

    if (options.replaceFile) {
      await deleteFile(folder, path.basename(options.replaceFile));
    }

    return result;
  }

  /**
   * Upload a contact enquiry attachment.
   */
  async uploadEnquiryAttachment(file, options = {}) {
    if (!file) {
      throw new AppError(UPLOAD_MESSAGES.NO_FILE, HTTP_STATUS.BAD_REQUEST);
    }

    const validation = validateEnquiryAttachment(file);
    if (!validation.valid) {
      throw new AppError(validation.message, HTTP_STATUS.BAD_REQUEST);
    }

    const folder = UPLOAD_FOLDERS.ENQUIRIES;
    let result;

    if (file.path && file.filename) {
      result = this.#fromDiskFile(file, folder);
    } else {
      result = formatUploadResult(
        await saveDocumentFile(file, {
          prefix: options.prefix || 'enquiry',
          folder,
        })
      );
    }

    if (options.replaceFile) {
      await deleteFile(folder, path.basename(options.replaceFile));
    }

    return result;
  }

  /**
   * Upload an SRS / quotation document.
   */
  async uploadSrs(file, options = {}) {
    if (!file) {
      throw new AppError(UPLOAD_MESSAGES.NO_FILE, HTTP_STATUS.BAD_REQUEST);
    }

    const validation = validateSrs(file);
    if (!validation.valid) {
      throw new AppError(validation.message, HTTP_STATUS.BAD_REQUEST);
    }

    const folderCheck = validateFolder(
      options.folder || UPLOAD_FOLDERS.SRS
    );

    if (!folderCheck.valid) {
      throw new AppError(folderCheck.message, HTTP_STATUS.BAD_REQUEST);
    }

    const allowed = [UPLOAD_FOLDERS.SRS, UPLOAD_FOLDERS.QUOTATIONS];
    if (!allowed.includes(folderCheck.folder)) {
      throw new AppError(
        `SRS files must be uploaded to: ${allowed.join(', ')}`,
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const folder = folderCheck.folder;
    let result;

    // Multer saves into uploads/srs by default — move if target is quotations
    if (file.path && file.filename) {
      if (folder !== UPLOAD_FOLDERS.SRS) {
        const moved = await saveDocumentFile(file, {
          prefix: options.prefix || 'srs',
          folder,
        });
        result = formatUploadResult(moved);
      } else {
        result = this.#fromDiskFile(file, folder);
      }
    } else {
      result = formatUploadResult(
        await saveDocumentFile(file, {
          prefix: options.prefix || 'srs',
          folder,
        })
      );
    }

    if (options.replaceFile) {
      await deleteFile(folder, path.basename(options.replaceFile));
    }

    return result;
  }

  /**
   * Delete a file by folder + filename.
   */
  async removeFile(folder, fileName) {
    const folderCheck = validateFolder(folder);
    if (!folderCheck.valid) {
      throw new AppError(folderCheck.message, HTTP_STATUS.BAD_REQUEST);
    }

    const safeName = path.basename(fileName || '');
    if (!safeName || safeName !== fileName) {
      throw new AppError(UPLOAD_MESSAGES.INVALID_FOLDER, HTTP_STATUS.BAD_REQUEST);
    }

    const filePath = resolveSafePath(folderCheck.folder, safeName);
    const exists = await fileExists(filePath);

    if (!exists) {
      throw new AppError(UPLOAD_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    await deleteFile(folderCheck.folder, safeName);

    return {
      folder: folderCheck.folder,
      fileName: safeName,
      deleted: true,
    };
  }

  /**
   * Resolve file info for GET /api/uploads/:folder/:filename
   */
  async getFileInfo(folder, fileName) {
    const folderCheck = validateFolder(folder);
    if (!folderCheck.valid) {
      throw new AppError(folderCheck.message, HTTP_STATUS.BAD_REQUEST);
    }

    const safeName = path.basename(fileName || '');
    const filePath = resolveSafePath(folderCheck.folder, safeName);
    const exists = await fileExists(filePath);

    if (!exists) {
      throw new AppError(UPLOAD_MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
    }

    return {
      folder: folderCheck.folder,
      fileName: safeName,
      url: buildFileUrl(folderCheck.folder, safeName),
      absolutePath: filePath,
    };
  }

  /** Expose allowed image folders for docs / clients */
  getImageFolders() {
    return [...IMAGE_FOLDERS];
  }
}

export default new UploadService();
