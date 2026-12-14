const mongoose = require('mongoose');
const ShippingZone = require('./shippingZone.model');
const Order = require('../orders/order.model');

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const ensureValidObjectId = (id, label = 'Shipping zone ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createAppError(`Invalid ${label}`, 400);
  }
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const createShippingZone = async (payload) => {
  const existing = await ShippingZone.findOne({
    governorate: { $regex: `^${escapeRegex(payload.governorate)}$`, $options: 'i' },
  })
    .select('_id')
    .lean();

  if (existing) {
    throw createAppError('A shipping zone for this governorate already exists', 409);
  }

  try {
    const zone = await ShippingZone.create({
      governorate: payload.governorate,
      shippingCost: payload.shippingCost,
      isActive: payload.isActive ?? true,
      estimatedDelivery: payload.estimatedDelivery,
    });
    return zone;
  } catch (error) {
    if (error.code === 11000) {
      throw createAppError('A shipping zone for this governorate already exists', 409);
    }
    throw error;
  }
};

const getShippingZones = async ({ includeInactive = false } = {}) => {
  const filter = includeInactive ? {} : { isActive: true };
  return ShippingZone.find(filter).sort({ governorate: 1 }).lean();
};

const getShippingZoneById = async (id, { includeInactive = false } = {}) => {
  ensureValidObjectId(id);

  const filter = { _id: id };
  if (!includeInactive) {
    filter.isActive = true;
  }

  const zone = await ShippingZone.findOne(filter).lean();
  if (!zone) {
    throw createAppError('Shipping zone not found', 404);
  }

  return zone;
};

const updateShippingZone = async (id, payload) => {
  ensureValidObjectId(id);

  const zone = await ShippingZone.findById(id);
  if (!zone) {
    throw createAppError('Shipping zone not found', 404);
  }

  if (payload.governorate !== undefined) {
    const duplicate = await ShippingZone.findOne({
      governorate: { $regex: `^${escapeRegex(payload.governorate)}$`, $options: 'i' },
      _id: { $ne: zone._id },
    })
      .select('_id')
      .lean();

    if (duplicate) {
      throw createAppError('A shipping zone for this governorate already exists', 409);
    }
    zone.governorate = payload.governorate;
  }

  if (payload.shippingCost !== undefined) {
    zone.shippingCost = payload.shippingCost;
  }

  if (payload.isActive !== undefined) {
    zone.isActive = payload.isActive;
  }

  if (payload.estimatedDelivery !== undefined) {
    zone.estimatedDelivery = payload.estimatedDelivery;
  }

  try {
    await zone.save();
    return zone;
  } catch (error) {
    if (error.code === 11000) {
      throw createAppError('A shipping zone for this governorate already exists', 409);
    }
    throw error;
  }
};

const deleteShippingZone = async (id) => {
  ensureValidObjectId(id);

  const zone = await ShippingZone.findById(id);
  if (!zone) {
    throw createAppError('Shipping zone not found', 404);
  }

  const isReferencedByOrders = await Order.exists({ shippingZone: zone._id });
  if (isReferencedByOrders) {
    throw createAppError(
      'Cannot delete shipping zone because it is referenced by existing orders. Deactivate it instead by setting isActive to false.',
      409
    );
  }

  await zone.deleteOne();
  return {
    id: zone._id,
    governorate: zone.governorate,
  };
};

module.exports = {
  createShippingZone,
  getShippingZones,
  getShippingZoneById,
  updateShippingZone,
  deleteShippingZone,
};
