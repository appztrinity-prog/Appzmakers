import blogService from '../services/blogService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createBlog = asyncHandler(async (req, res) => {
  const data = await blogService.createBlog(
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.CREATED,
    statusCode: HTTP_STATUS.CREATED,
    data,
  });
});

export const updateBlog = asyncHandler(async (req, res) => {
  const data = await blogService.updateBlog(
    req.params.id,
    req.body,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.UPDATED,
    data,
  });
});

export const deleteBlog = asyncHandler(async (req, res) => {
  const data = await blogService.deleteBlog(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getBlog = asyncHandler(async (req, res) => {
  const data = await blogService.getBlogById(req.params.id);
  return successResponse(res, {
    message: 'Blog retrieved successfully',
    data,
  });
});

export const getBlogs = asyncHandler(async (req, res) => {
  const result = await blogService.getBlogs(req.query);
  return successResponse(res, {
    message: 'Blogs retrieved successfully',
    data: result.blogs,
    meta: result.meta,
  });
});

export const getPublicBlogs = asyncHandler(async (req, res) => {
  const result = await blogService.getPublicBlogs(req.query);
  return successResponse(res, {
    message: 'Blogs retrieved successfully',
    data: result.blogs,
    meta: result.meta,
  });
});

export const getBlogBySlug = asyncHandler(async (req, res) => {
  const data = await blogService.getBlogBySlug(req.params.slug);
  return successResponse(res, {
    message: 'Blog retrieved successfully',
    data,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const data = await blogService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req),
    req.body.publishedAt
  );
  return successResponse(res, {
    message: 'Blog status updated successfully',
    data,
  });
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const data = await blogService.toggleFeatured(
    req.params.id,
    req.body.isFeatured,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: 'Blog featured flag updated successfully',
    data,
  });
});

export default {
  createBlog,
  updateBlog,
  deleteBlog,
  getBlog,
  getBlogs,
  getPublicBlogs,
  getBlogBySlug,
  changeStatus,
  toggleFeatured,
};
