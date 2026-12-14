const mongoose = require('mongoose');
const Wishlist = require('./wishlist.model');
const Product = require('../products/product.model');
const {
  calculateVariantPricing,
  isDiscountCurrentlyActive,
} = require('../products/product.service');

const PRODUCT_POPULATE_SPEC = {
  path: 'items.product',
  select:
    'name slug description category images variants discount isFeatured isActive createdAt updatedAt',
  populate: {
    path: 'category',
    select: 'name slug',
  },
};

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const ensureValidObjectId = (id, label = 'ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createAppError(`Invalid ${label}`, 400);
  }
};

const enrichProductForWishlist = (product, now = new Date()) => {
  const plain =
    typeof product.toObject === 'function' ? product.toObject() : { ...product };
  const discountActive = isDiscountCurrentlyActive(plain.discount, now);
  const variants = Array.isArray(plain.variants)
    ? plain.variants.map((variant) => {
        const pricing = calculateVariantPricing(variant.price, plain.discount, now);
        return {
          ...variant,
          originalPrice: pricing.originalPrice,
          finalPrice: pricing.finalPrice,
          discountAmount: pricing.discountAmount,
          discountApplied: pricing.discountApplied,
        };
      })
    : [];

  return {
    ...plain,
    discountActive,
    variants,
  };
};

const buildWishlistResponse = (wishlist, now = new Date()) => {
  if (!wishlist || !Array.isArray(wishlist.items) || wishlist.items.length === 0) {
    return {
      items: [],
      summary: {
        totalItemCount: 0,
        availableItemCount: 0,
        unavailableItemCount: 0,
      },
    };
  }

  let availableItemCount = 0;
  let unavailableItemCount = 0;

  const formattedItems = wishlist.items.map((entry) => {
    const rawProduct = entry.product;
    const isPopulatedProduct =
      rawProduct &&
      typeof rawProduct === 'object' &&
      rawProduct.name !== undefined;

    if (!isPopulatedProduct) {
      unavailableItemCount += 1;
      const fallbackId = rawProduct ? rawProduct.toString() : '';
      return {
        productId: fallbackId,
        addedAt: entry.addedAt || null,
        available: false,
        unavailableReason: 'Product no longer exists',
        product: null,
      };
    }

    if (!rawProduct.isActive) {
      unavailableItemCount += 1;
      return {
        productId: rawProduct._id.toString(),
        addedAt: entry.addedAt || null,
        available: false,
        unavailableReason: 'Product is currently inactive',
        product: {
          _id: rawProduct._id,
          name: rawProduct.name,
          slug: rawProduct.slug,
          images: Array.isArray(rawProduct.images) ? rawProduct.images : [],
          isActive: false,
        },
      };
    }

    availableItemCount += 1;
    const enriched = enrichProductForWishlist(rawProduct, now);
    return {
      productId: rawProduct._id.toString(),
      addedAt: entry.addedAt || null,
      available: true,
      unavailableReason: null,
      product: enriched,
    };
  });

  return {
    items: formattedItems,
    summary: {
      totalItemCount: formattedItems.length,
      availableItemCount,
      unavailableItemCount,
    },
  };
};

const loadPopulatedWishlist = async (userId) => {
  return Wishlist.findOne({ user: userId }).populate(PRODUCT_POPULATE_SPEC);
};

const getWishlist = async (userId) => {
  ensureValidObjectId(userId, 'user ID');
  const wishlist = await loadPopulatedWishlist(userId);
  return buildWishlistResponse(wishlist);
};

const addItemToWishlist = async (userId, productId) => {
  ensureValidObjectId(userId, 'user ID');
  ensureValidObjectId(productId, 'product ID');

  const product = await Product.findById(productId).select('_id isActive').lean();
  if (!product) {
    throw createAppError('Product not found', 404);
  }
  if (!product.isActive) {
    throw createAppError('Product is currently unavailable', 400);
  }

  let wishlist = await Wishlist.findOne({ user: userId });
  let alreadyExists = false;

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      items: [{ product: product._id, addedAt: new Date() }],
    });
  } else {
    const targetId = product._id.toString();
    const exists = wishlist.items.some(
      (entry) => entry.product && entry.product.toString() === targetId
    );
    if (exists) {
      alreadyExists = true;
    } else {
      wishlist.items.unshift({ product: product._id, addedAt: new Date() });
      await wishlist.save();
    }
  }

  const populated = await loadPopulatedWishlist(userId);
  return {
    wishlist: buildWishlistResponse(populated),
    alreadyExists,
  };
};

const removeWishlistItem = async (userId, productId) => {
  ensureValidObjectId(userId, 'user ID');
  ensureValidObjectId(productId, 'product ID');

  const wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    return buildWishlistResponse(null);
  }

  const targetId = productId.toString();
  const nextItems = wishlist.items.filter(
    (entry) => entry.product && entry.product.toString() !== targetId
  );

  if (nextItems.length !== wishlist.items.length) {
    wishlist.items = nextItems;
    await wishlist.save();
  }

  const populated = await loadPopulatedWishlist(userId);
  return buildWishlistResponse(populated);
};

const clearWishlist = async (userId) => {
  ensureValidObjectId(userId, 'user ID');

  const wishlist = await Wishlist.findOne({ user: userId });
  if (wishlist && wishlist.items.length > 0) {
    wishlist.items = [];
    await wishlist.save();
  }

  return buildWishlistResponse(null);
};

module.exports = {
  getWishlist,
  addItemToWishlist,
  removeWishlistItem,
  clearWishlist,
  buildWishlistResponse,
};
