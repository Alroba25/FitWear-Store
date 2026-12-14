const orderService = require('./order.service');

const handleControllerError = (res, error) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`Order controller error: ${error.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

const checkout = async (req, res) => {
  try {
    const order = await orderService.createOrderFromCart(req.user._id, req.body);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { order },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getMyOrders = async (req, res) => {
  try {
    const query = req.validatedQuery || {};
    const result = await orderService.getMyOrders(req.user._id, query);

    return res.status(200).json({
      success: true,
      count: result.orders.length,
      pagination: result.pagination,
      data: { orders: result.orders },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getAllOrders = async (req, res) => {
  try {
    const query = req.validatedQuery || {};
    const result = await orderService.getAllOrders(query);

    return res.status(200).json({
      success: true,
      count: result.orders.length,
      pagination: result.pagination,
      data: { orders: result.orders },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const order = await orderService.getOrderById(id, req.user);

    return res.status(200).json({
      success: true,
      data: { order },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const approveOrder = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const order = await orderService.approveOrder(id);

    return res.status(200).json({
      success: true,
      message: 'Order approved and inventory deducted successfully',
      data: { order },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const rejectOrder = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const { rejectionReason } = req.body;
    const order = await orderService.rejectOrder(id, rejectionReason);

    return res.status(200).json({
      success: true,
      message: 'Order rejected successfully',
      data: { order },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const processOrder = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const order = await orderService.processOrder(id);

    return res.status(200).json({
      success: true,
      message: 'Order moved to processing successfully',
      data: { order },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const shipOrder = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const order = await orderService.shipOrder(id);

    return res.status(200).json({
      success: true,
      message: 'Order marked as shipped successfully',
      data: { order },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const deliverOrder = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const order = await orderService.deliverOrder(id);

    return res.status(200).json({
      success: true,
      message: 'Order marked as delivered successfully',
      data: { order },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const { cancellationReason } = req.body || {};
    const order = await orderService.cancelOrder(id, req.user, cancellationReason);

    return res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

module.exports = {
  checkout,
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
