const express = require('express');
const orderController = require('./order.controller');
const {
  checkoutSchema,
  rejectOrderSchema,
  cancelOrderSchema,
  orderIdParamSchema,
  getOrdersQuerySchema,
  validateBody,
  validateParams,
  validateQuery,
} = require('./order.validation');
const authenticate = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');

const router = express.Router();

router.use(authenticate);

// Customer & shared routes (declare static paths before /:id)
router.post('/', validateBody(checkoutSchema), orderController.checkout);
router.get('/my-orders', validateQuery(getOrdersQuerySchema), orderController.getMyOrders);

// Admin list all orders
router.get(
  '/',
  authorizeRoles('admin'),
  validateQuery(getOrdersQuerySchema),
  orderController.getAllOrders
);

// Shared get-by-id (ownership enforced in service)
router.get('/:id', validateParams(orderIdParamSchema), orderController.getOrderById);

// Customer (pending own order) or Admin (pending/approved before shipping) cancel
router.patch(
  '/:id/cancel',
  validateParams(orderIdParamSchema),
  validateBody(cancelOrderSchema),
  orderController.cancelOrder
);

// Admin status transitions
router.patch(
  '/:id/approve',
  authorizeRoles('admin'),
  validateParams(orderIdParamSchema),
  orderController.approveOrder
);

router.patch(
  '/:id/reject',
  authorizeRoles('admin'),
  validateParams(orderIdParamSchema),
  validateBody(rejectOrderSchema),
  orderController.rejectOrder
);

router.patch(
  '/:id/process',
  authorizeRoles('admin'),
  validateParams(orderIdParamSchema),
  orderController.processOrder
);

router.patch(
  '/:id/ship',
  authorizeRoles('admin'),
  validateParams(orderIdParamSchema),
  orderController.shipOrder
);

router.patch(
  '/:id/deliver',
  authorizeRoles('admin'),
  validateParams(orderIdParamSchema),
  orderController.deliverOrder
);

module.exports = router;
