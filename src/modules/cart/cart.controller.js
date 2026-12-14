const cartService = require('./cart.service');

const handleControllerError = (res, error) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`Cart controller error: ${error.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

const getCart = async (req, res) => {
  try {
    const cart = await cartService.getCart(req.user._id);

    return res.status(200).json({
      success: true,
      data: { cart },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const addItem = async (req, res) => {
  try {
    const cart = await cartService.addItemToCart(req.user._id, req.body);

    return res.status(200).json({
      success: true,
      message: 'Item added to cart successfully',
      data: { cart },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const updateItemQuantity = async (req, res) => {
  try {
    const { itemId } = req.validatedParams;
    const { quantity } = req.body;
    const cart = await cartService.updateCartItemQuantity(
      req.user._id,
      itemId,
      quantity
    );

    return res.status(200).json({
      success: true,
      message: 'Cart item quantity updated successfully',
      data: { cart },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const removeItem = async (req, res) => {
  try {
    const { itemId } = req.validatedParams;
    const cart = await cartService.removeCartItem(req.user._id, itemId);

    return res.status(200).json({
      success: true,
      message: 'Item removed from cart successfully',
      data: { cart },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await cartService.clearCart(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Cart cleared successfully',
      data: { cart },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

module.exports = {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
};
