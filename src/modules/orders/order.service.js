const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('./order.model');
const Cart = require('../cart/cart.model');
const Product = require('../products/product.model');
const ShippingZone = require('../shipping/shippingZone.model');
const { calculateVariantPricing } = require('../products/product.service');
const {
  runInTransaction,
  enqueueOutboxEvent,
  triggerOutboxDrain,
} = require('../notifications/notificationOutbox.service');

const ALLOWED_TRANSITIONS = {
  pending: ['approved', 'rejected', 'cancelled'],
  approved: ['processing', 'cancelled'],
  rejected: [],
  processing: ['shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const roundCurrency = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const ensureValidObjectId = (id, label = 'Order ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createAppError(`Invalid ${label}`, 400);
  }
};

const generateOrderNumber = () => {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const randomSuffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `FW-${year}${month}${day}-${randomSuffix}`;
};

const assertValidTransition = (currentStatus, nextStatus) => {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw createAppError(
      `Invalid order status transition from "${currentStatus}" to "${nextStatus}"`,
      400
    );
  }
};

const createOrderFromCart = async (userId, { shippingZoneId, shippingAddress }) => {
  ensureValidObjectId(shippingZoneId, 'shipping zone ID');

  const createdOrder = await runInTransaction(async (session) => {
    const shippingZone = await ShippingZone.findById(shippingZoneId).session(session);
    if (!shippingZone) {
      throw createAppError('Selected shipping zone not found', 404);
    }
    if (!shippingZone.isActive) {
      throw createAppError('Selected shipping zone is currently inactive', 400);
    }

    const cart = await Cart.findOne({ user: userId }).session(session);
    if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
      throw createAppError('Cannot checkout with an empty cart', 400);
    }

    const now = new Date();
    const orderItems = [];
    let subtotal = 0;
    let totalDiscount = 0;

    for (const cartItem of cart.items) {
      const product = await Product.findById(cartItem.product).session(session);
      if (!product) {
        throw createAppError(
          'One or more products in your cart no longer exist',
          400
        );
      }
      if (!product.isActive) {
        throw createAppError(
          `Product "${product.name}" is currently inactive and cannot be ordered`,
          400
        );
      }

      const variant = product.variants.find(
        (v) => v._id.toString() === cartItem.variantId.toString()
      );
      if (!variant) {
        throw createAppError(
          `Selected variant for "${product.name}" is no longer available`,
          400
        );
      }

      if (variant.stock < cartItem.quantity) {
        throw createAppError(
          `Insufficient stock for "${product.name}" (${variant.size} / ${variant.color}). Available: ${variant.stock}, requested: ${cartItem.quantity}`,
          400
        );
      }

      const pricing = calculateVariantPricing(variant.price, product.discount, now);
      const itemSubtotal = roundCurrency(pricing.finalPrice * cartItem.quantity);
      const itemDiscountTotal = roundCurrency(
        pricing.discountAmount * cartItem.quantity
      );

      subtotal = roundCurrency(subtotal + itemSubtotal);
      totalDiscount = roundCurrency(totalDiscount + itemDiscountTotal);

      orderItems.push({
        product: product._id,
        variantId: variant._id,
        productName: product.name,
        productImage:
          product.images && product.images.length > 0 ? product.images[0].url : '',
        size: variant.size,
        color: variant.color,
        SKU: variant.sku,
        quantity: cartItem.quantity,
        originalUnitPrice: pricing.originalPrice,
        discountAmount: pricing.discountAmount,
        finalUnitPrice: pricing.finalPrice,
        itemSubtotal,
      });
    }

    const shippingCost = roundCurrency(shippingZone.shippingCost);
    const totalPrice = roundCurrency(subtotal + shippingCost);

    const shippingAddressSnapshot = {
      fullName: shippingAddress.fullName,
      phone: shippingAddress.phone,
      governorate: shippingAddress.governorate,
      city: shippingAddress.city,
      street: shippingAddress.street,
      building: shippingAddress.building,
      apartment: shippingAddress.apartment,
      additionalDetails: shippingAddress.additionalDetails,
    };

    let createdOrder = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const [orderDoc] = await Order.create(
          [
            {
              orderNumber: generateOrderNumber(),
              user: userId,
              items: orderItems,
              shippingAddress: shippingAddressSnapshot,
              shippingZone: shippingZone._id,
              shippingCost,
              subtotal,
              totalDiscount,
              totalPrice,
              status: 'pending',
              inventoryDeducted: false,
              inventoryRestored: false,
            },
          ],
          { session }
        );
        createdOrder = orderDoc;
        break;
      } catch (error) {
        if (error.code === 11000 && attempt < 2) {
          continue;
        }
        throw error;
      }
    }

    cart.items = [];
    await cart.save({ session });

    await enqueueOutboxEvent(
      {
        eventType: 'order_placed',
        eventKey: `order_placed:${createdOrder._id}`,
        payload: {
          orderId: createdOrder._id.toString(),
          orderNumber: createdOrder.orderNumber,
          userId: userId.toString(),
          totalPrice: createdOrder.totalPrice,
        },
      },
      { session }
    );

    return createdOrder;
  });

  triggerOutboxDrain();

  return createdOrder;
};

const getMyOrders = async (userId, { page = 1, limit = 10, status } = {}) => {
  const filter = { user: userId };
  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getAllOrders = async ({ page = 1, limit = 20, status } = {}) => {
  const filter = {};
  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getOrderById = async (orderId, requestingUser) => {
  ensureValidObjectId(orderId);

  const order = await Order.findById(orderId).populate('user', 'name email phone');
  if (!order) {
    throw createAppError('Order not found', 404);
  }

  const orderOwnerId =
    order.user && order.user._id ? order.user._id.toString() : order.user.toString();

  if (
    requestingUser.role !== 'admin' &&
    orderOwnerId !== requestingUser._id.toString()
  ) {
    throw createAppError('You do not have permission to view this order', 403);
  }

  return order;
};

const approveOrder = async (orderId) => {
  ensureValidObjectId(orderId);

  const approvedOrder = await runInTransaction(
    async (session) => {
      const order = await Order.findById(orderId).session(session);
      if (!order) {
        throw createAppError('Order not found', 404);
      }

      if (order.inventoryDeducted) {
        throw createAppError(
          'Inventory has already been deducted for this order',
          409
        );
      }

      assertValidTransition(order.status, 'approved');

      const transitions = [];

      for (const item of order.items) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: item.product,
            isActive: true,
            variants: {
              $elemMatch: {
                _id: item.variantId,
                stock: { $gte: item.quantity },
              },
            },
          },
          {
            $inc: { 'variants.$.stock': -item.quantity },
          },
          { returnDocument: 'after', session }
        );

        if (!updatedProduct) {
          const productCheck = await Product.findById(item.product).session(session);
          if (!productCheck) {
            throw createAppError(
              `Cannot approve order: product "${item.productName}" no longer exists`,
              400
            );
          }
          if (!productCheck.isActive) {
            throw createAppError(
              `Cannot approve order: product "${item.productName}" is inactive`,
              400
            );
          }
          const variantCheck = productCheck.variants.find(
            (v) => v._id.toString() === item.variantId.toString()
          );
          if (!variantCheck) {
            throw createAppError(
              `Cannot approve order: variant "${item.SKU}" for "${item.productName}" no longer exists`,
              400
            );
          }
          throw createAppError(
            `Cannot approve order: insufficient stock for "${item.productName}" (${item.size} / ${item.color}). Available: ${variantCheck.stock}, required: ${item.quantity}`,
            409
          );
        }

        const updatedVariant = updatedProduct.variants.find(
          (v) => v._id.toString() === item.variantId.toString()
        );
        if (updatedVariant) {
          transitions.push({
            productId: updatedProduct._id,
            productName: updatedProduct.name,
            sku: updatedVariant.sku,
            previousStock: updatedVariant.stock + item.quantity,
            nextStock: updatedVariant.stock,
          });
        }
      }

      const nextOrder = await Order.findOneAndUpdate(
        { _id: order._id, status: 'pending', inventoryDeducted: false },
        {
          $set: {
            status: 'approved',
            inventoryDeducted: true,
            approvedAt: new Date(),
          },
        },
        { returnDocument: 'after', session }
      );

      if (!nextOrder) {
        throw createAppError(
          'Order could not be approved because it was already modified',
          409
        );
      }

      await enqueueOutboxEvent(
        {
          eventType: 'order_status_changed',
          eventKey: `order_approved:${nextOrder._id}`,
          payload: {
            orderId: nextOrder._id.toString(),
            orderNumber: nextOrder.orderNumber,
            userId: nextOrder.user.toString(),
            nextStatus: 'approved',
          },
        },
        { session }
      );

      if (transitions.length > 0) {
        await enqueueOutboxEvent(
          {
            eventType: 'inventory_transitions',
            eventKey: `inventory_order_approved:${nextOrder._id}`,
            payload: {
              transitions: transitions.map((t) => ({
                productId: t.productId.toString(),
                productName: t.productName,
                sku: t.sku,
                previousStock: t.previousStock,
                nextStock: t.nextStock,
              })),
            },
          },
          { session }
        );
      }

      return nextOrder;
    }
  );

  triggerOutboxDrain();

  return approvedOrder;
};

const rejectOrder = async (orderId, rejectionReason) => {
  ensureValidObjectId(orderId);

  const rejectedOrder = await runInTransaction(async (session) => {
    const order = await Order.findById(orderId).session(session);
    if (!order) {
      throw createAppError('Order not found', 404);
    }

    assertValidTransition(order.status, 'rejected');

    order.status = 'rejected';
    order.rejectionReason = rejectionReason;
    order.rejectedAt = new Date();
    await order.save({ session });

    await enqueueOutboxEvent(
      {
        eventType: 'order_status_changed',
        eventKey: `order_rejected:${order._id}`,
        payload: {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          userId: order.user.toString(),
          nextStatus: 'rejected',
        },
      },
      { session }
    );

    return order;
  });

  triggerOutboxDrain();

  return rejectedOrder;
};

const processOrder = async (orderId) => {
  ensureValidObjectId(orderId);

  const processingOrder = await runInTransaction(async (session) => {
    const order = await Order.findById(orderId).session(session);
    if (!order) {
      throw createAppError('Order not found', 404);
    }

    assertValidTransition(order.status, 'processing');

    order.status = 'processing';
    await order.save({ session });

    await enqueueOutboxEvent(
      {
        eventType: 'order_status_changed',
        eventKey: `order_processing:${order._id}`,
        payload: {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          userId: order.user.toString(),
          nextStatus: 'processing',
        },
      },
      { session }
    );

    return order;
  });

  triggerOutboxDrain();

  return processingOrder;
};

const shipOrder = async (orderId) => {
  ensureValidObjectId(orderId);

  const shippedOrder = await runInTransaction(async (session) => {
    const order = await Order.findById(orderId).session(session);
    if (!order) {
      throw createAppError('Order not found', 404);
    }

    assertValidTransition(order.status, 'shipped');

    order.status = 'shipped';
    order.shippedAt = new Date();
    await order.save({ session });

    await enqueueOutboxEvent(
      {
        eventType: 'order_status_changed',
        eventKey: `order_shipped:${order._id}`,
        payload: {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          userId: order.user.toString(),
          nextStatus: 'shipped',
        },
      },
      { session }
    );

    return order;
  });

  triggerOutboxDrain();

  return shippedOrder;
};

const deliverOrder = async (orderId) => {
  ensureValidObjectId(orderId);

  const deliveredOrder = await runInTransaction(async (session) => {
    const order = await Order.findById(orderId).session(session);
    if (!order) {
      throw createAppError('Order not found', 404);
    }

    assertValidTransition(order.status, 'delivered');

    order.status = 'delivered';
    order.deliveredAt = new Date();
    await order.save({ session });

    await enqueueOutboxEvent(
      {
        eventType: 'order_status_changed',
        eventKey: `order_delivered:${order._id}`,
        payload: {
          orderId: order._id.toString(),
          orderNumber: order.orderNumber,
          userId: order.user.toString(),
          nextStatus: 'delivered',
        },
      },
      { session }
    );

    return order;
  });

  triggerOutboxDrain();

  return deliveredOrder;
};

const cancelOrder = async (orderId, requestingUser, cancellationReason) => {
  ensureValidObjectId(orderId);

  const existingOrder = await Order.findById(orderId);
  if (!existingOrder) {
    throw createAppError('Order not found', 404);
  }

  const isAdmin = requestingUser.role === 'admin';
  const isOwner = existingOrder.user.toString() === requestingUser._id.toString();

  if (!isAdmin && !isOwner) {
    throw createAppError('You do not have permission to cancel this order', 403);
  }

  if (!isAdmin && existingOrder.status !== 'pending') {
    throw createAppError(
      'Customers can only cancel pending orders. Please contact support for approved orders.',
      403
    );
  }

  assertValidTransition(existingOrder.status, 'cancelled');

  // Pending order cancellation: no inventory was deducted, so do not restore inventory.
  // Execute status update + outbox enqueue atomically in a MongoDB transaction.
  if (existingOrder.status === 'pending') {
    const cancelledPending = await runInTransaction(async (session) => {
      const updated = await Order.findOneAndUpdate(
        { _id: existingOrder._id, status: 'pending', inventoryDeducted: false },
        {
          $set: {
            status: 'cancelled',
            cancelledAt: new Date(),
            ...(cancellationReason ? { cancellationReason } : {}),
          },
        },
        { returnDocument: 'after', session }
      );

      if (!updated) {
        throw createAppError(
          'Order could not be cancelled because its status changed',
          409
        );
      }

      await enqueueOutboxEvent(
        {
          eventType: 'order_cancelled',
          eventKey: `order_cancelled:${updated._id}`,
          payload: {
            orderId: updated._id.toString(),
            orderNumber: updated.orderNumber,
            userId: updated.user.toString(),
            cancelledByRole: requestingUser.role,
          },
        },
        { session }
      );

      return updated;
    });

    triggerOutboxDrain();

    return cancelledPending;
  }

  // Approved order cancellation (before shipping): atomically restore inventory once in a transaction.
  const cancelledApproved = await runInTransaction(async (session) => {
    const order = await Order.findById(orderId).session(session);
    if (!order) {
      throw createAppError('Order not found', 404);
    }

    assertValidTransition(order.status, 'cancelled');

    if (!order.inventoryDeducted) {
      throw createAppError(
        'Approved order has no deducted inventory to restore',
        409
      );
    }

    if (order.inventoryRestored) {
      throw createAppError(
        'Inventory has already been restored for this order',
        409
      );
    }

    const cancelledOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        status: 'approved',
        inventoryDeducted: true,
        inventoryRestored: false,
      },
      {
        $set: {
          status: 'cancelled',
          inventoryRestored: true,
          cancelledAt: new Date(),
          ...(cancellationReason ? { cancellationReason } : {}),
        },
      },
      { returnDocument: 'after', session }
    );

    if (!cancelledOrder) {
      throw createAppError(
        'Order could not be cancelled because its state changed concurrently',
        409
      );
    }

    for (const item of order.items) {
      const restoredProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          'variants._id': item.variantId,
        },
        {
          $inc: { 'variants.$.stock': item.quantity },
        },
        { returnDocument: 'after', session }
      );

      if (!restoredProduct) {
        throw createAppError(
          `Cannot restore inventory: product or variant "${item.SKU}" no longer exists`,
          409
        );
      }
    }

    await enqueueOutboxEvent(
      {
        eventType: 'order_cancelled',
        eventKey: `order_cancelled:${cancelledOrder._id}`,
        payload: {
          orderId: cancelledOrder._id.toString(),
          orderNumber: cancelledOrder.orderNumber,
          userId: cancelledOrder.user.toString(),
          cancelledByRole: requestingUser.role,
        },
      },
      { session }
    );

    return cancelledOrder;
  });

  triggerOutboxDrain();

  return cancelledApproved;
};

module.exports = {
  ALLOWED_TRANSITIONS,
  generateOrderNumber,
  createOrderFromCart,
  getMyOrders,
  getAllOrders,
  getOrderById,
  approveOrder,
  rejectOrder,
  processOrder,
  shipOrder,
  deliverOrder,
  cancelOrder,
};
