const mongoose = require('mongoose');

const shippingZoneSchema = new mongoose.Schema(
  {
    governorate: {
      type: String,
      required: [true, 'Governorate name is required'],
      unique: true,
      trim: true,
    },
    shippingCost: {
      type: Number,
      required: [true, 'Shipping cost is required'],
      min: [0, 'Shipping cost cannot be negative'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    estimatedDelivery: {
      type: String,
      required: [true, 'Estimated delivery time is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

shippingZoneSchema.index({ isActive: 1, governorate: 1 });

const ShippingZone = mongoose.model('ShippingZone', shippingZoneSchema);

module.exports = ShippingZone;
