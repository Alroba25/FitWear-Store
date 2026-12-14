const express = require('express');
const categoryController = require('./category.controller');
const {
  createCategorySchema,
  updateCategorySchema,
  categoryIdParamSchema,
  getCategoriesQuerySchema,
  getCategoryByIdQuerySchema,
  validateBody,
  validateParams,
  validateQuery,
} = require('./category.validation');
const authenticate = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

const router = express.Router();

const requireAdminIfIncludeInactive = (req, res, next) => {
  if (req.query.includeInactive === 'true') {
    return authenticate(req, res, () => authorizeRoles('admin')(req, res, next));
  }
  return next();
};

router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  validateBody(createCategorySchema),
  categoryController.createCategory
);

router.get(
  '/',
  requireAdminIfIncludeInactive,
  validateQuery(getCategoriesQuerySchema),
  categoryController.getCategories
);

router.get(
  '/:id',
  requireAdminIfIncludeInactive,
  validateParams(categoryIdParamSchema),
  validateQuery(getCategoryByIdQuerySchema),
  categoryController.getCategoryById
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(categoryIdParamSchema),
  validateBody(updateCategorySchema),
  categoryController.updateCategory
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(categoryIdParamSchema),
  categoryController.deleteCategory
);

module.exports = router;
