const shippingService = require('./shipping.service');

const handleControllerError = (res, error) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`Shipping controller error: ${error.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

const createShippingZone = async (req, res) => {
  try {
    const shippingZone = await shippingService.createShippingZone(req.body);
    return res.status(201).json({
      success: true,
      message: 'Shipping zone created successfully',
      data: { shippingZone },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getShippingZones = async (req, res) => {
  try {
    const query = req.validatedQuery || {};
    const includeInactive = query.includeInactive === 'true';
    const shippingZones = await shippingService.getShippingZones({ includeInactive });

    return res.status(200).json({
      success: true,
      count: shippingZones.length,
      data: { shippingZones },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getShippingZoneById = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const query = req.validatedQuery || {};
    const includeInactive = query.includeInactive === 'true';
    const shippingZone = await shippingService.getShippingZoneById(id, { includeInactive });

    return res.status(200).json({
      success: true,
      data: { shippingZone },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const updateShippingZone = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const shippingZone = await shippingService.updateShippingZone(id, req.body);

    return res.status(200).json({
      success: true,
      message: 'Shipping zone updated successfully',
      data: { shippingZone },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const deleteShippingZone = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const shippingZone = await shippingService.deleteShippingZone(id);

    return res.status(200).json({
      success: true,
      message: 'Shipping zone deleted successfully',
      data: { shippingZone },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

module.exports = {
  createShippingZone,
  getShippingZones,
  getShippingZoneById,
  updateShippingZone,
  deleteShippingZone,
};
