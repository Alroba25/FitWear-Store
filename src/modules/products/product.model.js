const mongoose = require('mongoose');

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      trim: true,
    },
    alt: {
      type: String,
      trim: true,
    },
  },
  { _id: true }
);

const variantSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      required: [true, 'Variant size is required'],
      trim: true,
    },
    color: {
      type: String,
      required: [true, 'Variant color is required'],
      trim: true,
    },
    colorCode: {
      type: String,
      trim: true,
      match: [HEX_COLOR_REGEX, 'Color code must be a valid HEX color'],
    },
    price: {
      type: Number,
      required: [true, 'Variant price is required'],
      min: [0, 'Variant price cannot be negative'],
    },
    stock: {
      type: Number,
      required: [true, 'Variant stock is required'],
      min: [0, 'Variant stock cannot be negative'],
      default: 0,
    },
    sku: {
      type: String,
      required: [true, 'Variant SKU is required'],
      trim: true,
    },
  },
  { _id: true }
);

const discountSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: [true, 'Discount type is required'],
    },
    value: {
      type: Number,
      required: [true, 'Discount value is required'],
      validate: {
        validator(val) {
          return typeof val === 'number' && val > 0;
        },
        message: 'Discount value must be greater than 0',
      },
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const validateVariantCollection = (variants) => {
  if (!Array.isArray(variants) || variants.length === 0) {
    return false;
  }

  const seenCombinations = new Set();
  const seenSkus = new Set();

  for (const variant of variants) {
    const comboKey = `${(variant.size || '').trim().toLowerCase()}::${(variant.color || '').trim().toLowerCase()}`;
    if (seenCombinations.has(comboKey)) {
      return false;
    }
    seenCombinations.add(comboKey);

    const skuKey = (variant.sku || '').trim().toLowerCase();
    if (seenSkus.has(skuKey)) {
      return false;
    }
    seenSkus.add(skuKey);
  }

  return true;
};

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product category is required'],
    },
    images: {
      type: [imageSchema],
      default: [],
    },
    variants: {
      type: [variantSchema],
      required: [true, 'At least one product variant is required'],
      validate: {
        validator: validateVariantCollection,
        message:
          'Product must have at least one variant with unique size+color combinations and unique SKUs',
      },
    },
    discount: {
      type: discountSchema,
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ isActive: 1, isFeatured: 1, createdAt: -1 });
productSchema.index({ 'variants.size': 1, 'variants.color': 1 });
productSchema.index({ 'variants.price': 1 });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
