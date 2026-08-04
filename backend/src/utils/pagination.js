/**
 * Build pagination metadata from Sequelize findAndCountAll result
 */
export const getPagination = (page = 1, limit = 10) => {
  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (parsedPage - 1) * parsedLimit;

  return {
    page: parsedPage,
    limit: parsedLimit,
    offset,
  };
};

export const buildPaginationMeta = (count, page, limit) => {
  const totalPages = Math.ceil(count / limit) || 1;

  return {
    total: count,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

export default { getPagination, buildPaginationMeta };
