const express = require('express');
const shippingController = require('./shipping.controller');
const {
  createShippingZoneSchema,
  updateShippingZoneSchema,
  shippingZoneIdParamSchema,
  getShippingZonesQuerySchema,
  validateBody,
  validateParams,
  validateQuery,
} = require('./shipping.validation');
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
  validateBody(createShippingZoneSchema),
  shippingController.createShippingZone
);

router.get(
  '/',
  requireAdminIfIncludeInactive,
  validateQuery(getShippingZonesQuerySchema),
  shippingController.getShippingZones
);

router.get(
  '/:id',
  requireAdminIfIncludeInactive,
  validateParams(shippingZoneIdParamSchema),
  validateQuery(getShippingZonesQuerySchema),
  shippingController.getShippingZoneById
);

router.patch(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(shippingZoneIdParamSchema),
  validateBody(updateShippingZoneSchema),
  shippingController.updateShippingZone
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  validateParams(shippingZoneIdParamSchema),
  shippingController.deleteShippingZone
);

module.exports = router;
