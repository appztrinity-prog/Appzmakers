import blogCategoryService from '../services/blogCategoryService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

export const createBlogCategory = asyncHandler(async (req, res) => {
  const data = await blogCategoryService.createCategory(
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

export const updateBlogCategory = asyncHandler(async (req, res) => {
  const data = await blogCategoryService.updateCategory(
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

export const deleteBlogCategory = asyncHandler(async (req, res) => {
  const data = await blogCategoryService.deleteCategory(
    req.params.id,
    req.user,
    requestMeta(req)
  );
  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

export const getBlogCategories = asyncHandler(async (req, res) => {
  const result = await blogCategoryService.getCategories(req.query);
  return successResponse(res, {
    message: 'Blog categories retrieved successfully',
    data: result.categories,
    meta: result.meta,
  });
});

export const getBlogCategory = asyncHandler(async (req, res) => {
  const data = await blogCategoryService.getCategoryById(req.params.id);
  return successResponse(res, {
    message: 'Blog category retrieved successfully',
    data,
  });
});

export default {
  createBlogCategory,
  updateBlogCategory,
  deleteBlogCategory,
  getBlogCategories,
  getBlogCategory,
};
