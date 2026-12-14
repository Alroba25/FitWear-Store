const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product is required'],
    },
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Variant ID is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Quantity must be an integer',
      },
    },
  },
  { _id: true }
);

const validateNoDuplicateItems = (items) => {
  if (!Array.isArray(items)) {
    return true;
  }

  const seen = new Set();
  for (const item of items) {
    const productId = item.product ? item.product.toString() : '';
    const variantId = item.variantId ? item.variantId.toString() : '';
    const key = `${productId}::${variantId}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
  }

  return true;
};

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      unique: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
      validate: {
        validator: validateNoDuplicateItems,
        message: 'Cart cannot contain duplicate product and variant entries',
      },
    },
  },
  {
    timestamps: true,
  }
);

const Cart = mongoose.model('Cart', cartSchema);

module.exports = Cart;
