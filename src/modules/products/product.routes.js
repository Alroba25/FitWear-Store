const express = require('express');
const productController = require('./product.controller');
const {
  createProductSchema,
  updateProductSchema,
  updateProductStatusSchema,
  productIdParamSchema,
  productImageParamsSchema,
  getProductsQuerySchema,
  getProductByIdQuerySchema,
  validateBody,
  validateParams,
  validateQuery,
} = require('./product.validation');
const authenticate = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');
const { uploadProductImages } = require('../../middlewares/upload.middleware');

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
  validateBody(createProductSchema),
  productController.createProduct
);

router.get(
  '/',
  requireAdminIfIncludeInactive,
  validateQuery(getProductsQuerySchema),
  productController.getProducts
);

router.get(
  '/:id',
  requireAdminIfIncludeInactive,
  validateParams(productIdParamSchema),
  validateQuery(getProductByIdQuerySchema),
  productController.getProductById
);

router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles('admin'),
  validateParams(productIdParamSchema),
  validateBody(updateProductStatusSchema),
  productController.updateProductStatus
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(productIdParamSchema),
  validateBody(updateProductSchema),
  productController.updateProduct
);

router.post(
  '/:id/images',
  authenticate,
  authorizeRoles('admin'),
  validateParams(productIdParamSchema),
  uploadProductImages,
  productController.uploadProductImages
);

router.delete(
  '/:id/images/:imageId',
  authenticate,
  authorizeRoles('admin'),
  validateParams(productImageParamsSchema),
  productController.deleteProductImage
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(productIdParamSchema),
  productController.deleteProduct
);

module.exports = router;
