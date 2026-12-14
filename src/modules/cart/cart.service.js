const mongoose = require('mongoose');
const Cart = require('./cart.model');
const Product = require('../products/product.model');
const {
  calculateVariantPricing,
  isDiscountCurrentlyActive,
} = require('../products/product.service');

const PRODUCT_POPULATE_FIELDS = 'name slug images variants discount isActive';

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const roundCurrency = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const ensureValidObjectId = (id, label = 'ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createAppError(`Invalid ${label}`, 400);
  }
};

const findVariantInProduct = (product, variantId) => {
  if (!product || !Array.isArray(product.variants)) {
    return null;
  }

  const targetId = variantId.toString();
  return (
    product.variants.find(
      (variant) => variant._id && variant._id.toString() === targetId
    ) || null
  );
};

const buildCartResponse = (cart, now = new Date()) => {
  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    return {
      items: [],
      summary: {
        originalSubtotal: 0,
        totalDiscount: 0,
        cartSubtotal: 0,
        totalItemCount: 0,
        unavailableItemCount: 0,
      },
    };
  }

  let originalSubtotal = 0;
  let totalDiscount = 0;
  let cartSubtotal = 0;
  let totalItemCount = 0;
  let unavailableItemCount = 0;

  const formattedItems = cart.items.map((item) => {
    const product =
      item.product && typeof item.product === 'object' && item.product.name !== undefined
        ? item.product
        : null;

    if (!product || !product.isActive) {
      unavailableItemCount += 1;
      return {
        itemId: item._id,
        product: product
          ? {
              id: product._id,
              name: product.name,
              slug: product.slug,
              image: product.images && product.images.length > 0 ? product.images[0] : null,
              isActive: product.isActive,
            }
          : null,
        variantId: item.variantId,
        size: null,
        color: null,
        colorCode: null,
        sku: null,
        quantity: item.quantity,
        available: false,
        inStock: false,
        availableStock: 0,
        unavailableReason: !product
          ? 'Product no longer exists'
          : 'Product is currently inactive',
        originalUnitPrice: 0,
        discountAmount: 0,
        discountPercentage: 0,
        finalUnitPrice: 0,
        itemSubtotal: 0,
      };
    }

    const variant = findVariantInProduct(product, item.variantId);
    if (!variant) {
      unavailableItemCount += 1;
      return {
        itemId: item._id,
        product: {
          id: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images && product.images.length > 0 ? product.images[0] : null,
          isActive: product.isActive,
        },
        variantId: item.variantId,
        size: null,
        color: null,
        colorCode: null,
        sku: null,
        quantity: item.quantity,
        available: false,
        inStock: false,
        availableStock: 0,
        unavailableReason: 'Selected variant is no longer available',
        originalUnitPrice: 0,
        discountAmount: 0,
        discountPercentage: 0,
        finalUnitPrice: 0,
        itemSubtotal: 0,
      };
    }

    const pricing = calculateVariantPricing(variant.price, product.discount, now);
    const itemOriginalTotal = roundCurrency(pricing.originalPrice * item.quantity);
    const itemDiscountTotal = roundCurrency(pricing.discountAmount * item.quantity);
    const itemSubtotal = roundCurrency(pricing.finalPrice * item.quantity);
    const inStock = variant.stock >= item.quantity;

    originalSubtotal = roundCurrency(originalSubtotal + itemOriginalTotal);
    totalDiscount = roundCurrency(totalDiscount + itemDiscountTotal);
    cartSubtotal = roundCurrency(cartSubtotal + itemSubtotal);
    totalItemCount += item.quantity;

    return {
      itemId: item._id,
      product: {
        id: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images && product.images.length > 0 ? product.images[0] : null,
        isActive: product.isActive,
      },
      variantId: variant._id,
      size: variant.size,
      color: variant.color,
      colorCode: variant.colorCode || null,
      sku: variant.sku,
      quantity: item.quantity,
      available: true,
      inStock,
      availableStock: variant.stock,
      stockWarning: inStock
        ? null
        : variant.stock === 0
          ? 'This variant is currently out of stock'
          : `Only ${variant.stock} item(s) available in stock`,
      originalUnitPrice: pricing.originalPrice,
      discountAmount: pricing.discountAmount,
      discountPercentage: pricing.discountPercentage,
      finalUnitPrice: pricing.finalPrice,
      itemSubtotal,
      discountApplied: isDiscountCurrentlyActive(product.discount, now),
    };
  });

  return {
    items: formattedItems,
    summary: {
      originalSubtotal,
      totalDiscount,
      cartSubtotal,
      totalItemCount,
      unavailableItemCount,
    },
  };
};

const getCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: PRODUCT_POPULATE_FIELDS,
  });

  return buildCartResponse(cart);
};

const addItemToCart = async (userId, { productId, variantId, quantity }) => {
  ensureValidObjectId(productId, 'product ID');
  ensureValidObjectId(variantId, 'variant ID');

  const product = await Product.findById(productId).select(PRODUCT_POPULATE_FIELDS);
  if (!product) {
    throw createAppError('Product not found', 404);
  }

  if (!product.isActive) {
    throw createAppError('Product is currently inactive', 400);
  }

  const variant = findVariantInProduct(product, variantId);
  if (!variant) {
    throw createAppError('Selected variant does not belong to this product', 404);
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  const existingItem = cart.items.find(
    (item) =>
      item.product.toString() === product._id.toString() &&
      item.variantId.toString() === variant._id.toString()
  );

  if (existingItem) {
    const combinedQuantity = existingItem.quantity + quantity;
    if (combinedQuantity > variant.stock) {
      throw createAppError(
        `Insufficient stock. Available stock: ${variant.stock}`,
        400
      );
    }
    existingItem.quantity = combinedQuantity;
  } else {
    if (quantity > variant.stock) {
      throw createAppError(
        `Insufficient stock. Available stock: ${variant.stock}`,
        400
      );
    }
    cart.items.push({
      product: product._id,
      variantId: variant._id,
      quantity,
    });
  }

  await cart.save();
  await cart.populate({
    path: 'items.product',
    select: PRODUCT_POPULATE_FIELDS,
  });

  return buildCartResponse(cart);
};

const updateCartItemQuantity = async (userId, itemId, quantity) => {
  ensureValidObjectId(itemId, 'cart item ID');

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw createAppError('Cart not found', 404);
  }

  const item = cart.items.find(
    (cartItem) => cartItem._id && cartItem._id.toString() === itemId.toString()
  );
  if (!item) {
    throw createAppError('Cart item not found', 404);
  }

  const product = await Product.findById(item.product).select(PRODUCT_POPULATE_FIELDS);
  if (!product || !product.isActive) {
    throw createAppError('Product is no longer active or available', 400);
  }

  const variant = findVariantInProduct(product, item.variantId);
  if (!variant) {
    throw createAppError('Selected variant is no longer available', 400);
  }

  if (quantity > variant.stock) {
    throw createAppError(
      `Insufficient stock. Available stock: ${variant.stock}`,
      400
    );
  }

  item.quantity = quantity;
  await cart.save();
  await cart.populate({
    path: 'items.product',
    select: PRODUCT_POPULATE_FIELDS,
  });

  return buildCartResponse(cart);
};

const removeCartItem = async (userId, itemId) => {
  ensureValidObjectId(itemId, 'cart item ID');

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw createAppError('Cart not found', 404);
  }

  const itemIndex = cart.items.findIndex(
    (cartItem) => cartItem._id && cartItem._id.toString() === itemId.toString()
  );
  if (itemIndex === -1) {
    throw createAppError('Cart item not found', 404);
  }

  cart.items.splice(itemIndex, 1);
  await cart.save();
  await cart.populate({
    path: 'items.product',
    select: PRODUCT_POPULATE_FIELDS,
  });

  return buildCartResponse(cart);
};

const clearCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (cart) {
    cart.items = [];
    await cart.save();
  }

  return buildCartResponse(null);
};

module.exports = {
  buildCartResponse,
  getCart,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
};
