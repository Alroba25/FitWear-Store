const express = require('express');
const cartController = require('./cart.controller');
const {
  addCartItemSchema,
  updateCartItemSchema,
  cartItemIdParamSchema,
  validateBody,
  validateParams,
} = require('./cart.validation');
const authenticate = require('../../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/', cartController.getCart);

router.post('/items', validateBody(addCartItemSchema), cartController.addItem);

router.patch(
  '/items/:itemId',
  validateParams(cartItemIdParamSchema),
  validateBody(updateCartItemSchema),
  cartController.updateItemQuantity
);

router.delete(
  '/items/:itemId',
  validateParams(cartItemIdParamSchema),
  cartController.removeItem
);

router.delete('/', cartController.clearCart);

module.exports = router;
