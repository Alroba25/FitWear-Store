const mongoose = require('mongoose');

const ORDER_STATUSES = [
  'pending',
  'approved',
  'rejected',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
    },
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Variant reference is required'],
    },
    productName: {
      type: String,
      required: [true, 'Product name snapshot is required'],
      trim: true,
    },
    productImage: {
      type: String,
      default: '',
      trim: true,
    },
    size: {
      type: String,
      required: [true, 'Size snapshot is required'],
      trim: true,
    },
    color: {
      type: String,
      required: [true, 'Color snapshot is required'],
      trim: true,
    },
    SKU: {
      type: String,
      required: [true, 'SKU snapshot is required'],
      trim: true,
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
    originalUnitPrice: {
      type: Number,
      required: [true, 'Original unit price snapshot is required'],
      min: [0, 'Original unit price cannot be negative'],
    },
    discountAmount: {
      type: Number,
      required: [true, 'Discount amount snapshot is required'],
      min: [0, 'Discount amount cannot be negative'],
      default: 0,
    },
    finalUnitPrice: {
      type: Number,
      required: [true, 'Final unit price snapshot is required'],
      min: [0, 'Final unit price cannot be negative'],
    },
    itemSubtotal: {
      type: Number,
      required: [true, 'Item subtotal snapshot is required'],
      min: [0, 'Item subtotal cannot be negative'],
    },
  },
  { _id: true }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    governorate: {
      type: String,
      required: [true, 'Governorate is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    street: {
      type: String,
      required: [true, 'Street is required'],
      trim: true,
    },
    building: {
      type: String,
      required: [true, 'Building is required'],
      trim: true,
    },
    apartment: {
      type: String,
      trim: true,
    },
    additionalDetails: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: [true, 'Order number is required'],
      unique: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    items: {
      type: [orderItemSchema],
      required: [true, 'Order items are required'],
      validate: {
        validator(val) {
          return Array.isArray(val) && val.length > 0;
        },
        message: 'Order must contain at least one item',
      },
    },
    shippingAddress: {
      type: shippingAddressSchema,
      required: [true, 'Shipping address is required'],
    },
    shippingZone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ShippingZone',
      required: [true, 'Shipping zone is required'],
    },
    shippingCost: {
      type: Number,
      required: [true, 'Shipping cost snapshot is required'],
      min: [0, 'Shipping cost cannot be negative'],
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
      min: [0, 'Subtotal cannot be negative'],
    },
    totalDiscount: {
      type: Number,
      required: [true, 'Total discount is required'],
      min: [0, 'Total discount cannot be negative'],
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
      min: [0, 'Total price cannot be negative'],
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'pending',
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    cancellationReason: {
      type: String,
      trim: true,
    },
    approvedAt: {
      type: Date,
    },
    shippedAt: {
      type: Date,
    },
    deliveredAt: {
      type: Date,
    },
    cancelledAt: {
      type: Date,
    },
    rejectedAt: {
      type: Date,
    },
    inventoryDeducted: {
      type: Boolean,
      default: false,
    },
    inventoryRestored: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ 'items.product': 1 });
orderSchema.index({ shippingZone: 1 });

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
module.exports.ORDER_STATUSES = ORDER_STATUSES;
