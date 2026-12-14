const express = require('express');
const wishlistController = require('./wishlist.controller');
const {
  addWishlistItemSchema,
  wishlistProductIdParamSchema,
  validateBody,
  validateParams,
} = require('./wishlist.validation');
const authenticate = require('../../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/', wishlistController.getWishlist);

router.post(
  '/items',
  validateBody(addWishlistItemSchema),
  wishlistController.addItem
);

router.delete(
  '/items/:productId',
  validateParams(wishlistProductIdParamSchema),
  wishlistController.removeItem
);

router.delete('/', wishlistController.clearWishlist);

module.exports = router;
