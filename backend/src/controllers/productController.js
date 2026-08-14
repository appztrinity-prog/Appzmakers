import productService from '../services/productService.js';
import { asyncHandler } from '../helpers/asyncHandler.js';
import { successResponse } from '../helpers/responseHelper.js';
import { HTTP_STATUS, MESSAGES } from '../constants/index.js';

const requestMeta = (req) => ({
  ip: req.ip || req.connection?.remoteAddress,
});

/**
 * POST /api/admin/products
 */
export const createProduct = asyncHandler(async (req, res) => {
  const data = await productService.createProduct(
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

/**
 * PUT /api/admin/products/:id
 */
export const updateProduct = asyncHandler(async (req, res) => {
  const data = await productService.updateProduct(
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

/**
 * DELETE /api/admin/products/:id
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const data = await productService.deleteProduct(
    req.params.id,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: MESSAGES.DELETED,
    data,
  });
});

/**
 * GET /api/admin/products/:id
 */
export const getProduct = asyncHandler(async (req, res) => {
  const data = await productService.getProductById(req.params.id);

  return successResponse(res, {
    message: 'Product retrieved successfully',
    data,
  });
});

/**
 * GET /api/admin/products
 */
export const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.getProducts(req.query);

  return successResponse(res, {
    message: 'Products retrieved successfully',
    data: result.products,
    meta: result.meta,
  });
});

/**
 * GET /api/products (public — PUBLISHED only)
 */
export const getPublicProducts = asyncHandler(async (req, res) => {
  const result = await productService.getPublicProducts(req.query);

  return successResponse(res, {
    message: 'Products retrieved successfully',
    data: result.products,
    meta: result.meta,
  });
});

/**
 * GET /api/products/:slug
 */
export const getProductBySlug = asyncHandler(async (req, res) => {
  const data = await productService.getProductBySlug(req.params.slug);

  return successResponse(res, {
    message: 'Product retrieved successfully',
    data,
  });
});

/**
 * PATCH /api/admin/products/:id/status
 */
export const changeStatus = asyncHandler(async (req, res) => {
  const data = await productService.changeStatus(
    req.params.id,
    req.body.status,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: 'Product status updated successfully',
    data,
  });
});

/**
 * PATCH /api/admin/products/reorder
 */
export const reorderProducts = asyncHandler(async (req, res) => {
  const data = await productService.reorderProducts(
    req.body.items,
    req.user,
    requestMeta(req)
  );

  return successResponse(res, {
    message: 'Products reordered successfully',
    data,
  });
});

export default {
  createProduct,
  updateProduct,
  deleteProduct,
  getProduct,
  getProducts,
  getPublicProducts,
  getProductBySlug,
  changeStatus,
  reorderProducts,
};
