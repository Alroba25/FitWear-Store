const wishlistService = require('./wishlist.service');

const handleControllerError = (res, error) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`Wishlist controller error: ${error.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

const getWishlist = async (req, res) => {
  try {
    const wishlist = await wishlistService.getWishlist(req.user._id);
    return res.status(200).json({
      success: true,
      data: { wishlist },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const addItem = async (req, res) => {
  try {
    const { productId } = req.body;
    const { wishlist, alreadyExists } = await wishlistService.addItemToWishlist(
      req.user._id,
      productId
    );

    return res.status(200).json({
      success: true,
      message: alreadyExists
        ? 'Product is already in your wishlist'
        : 'Product added to wishlist successfully',
      data: { wishlist, alreadyExists },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const removeItem = async (req, res) => {
  try {
    const { productId } = req.validatedParams;
    const wishlist = await wishlistService.removeWishlistItem(
      req.user._id,
      productId
    );

    return res.status(200).json({
      success: true,
      message: 'Product removed from wishlist successfully',
      data: { wishlist },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const clearWishlist = async (req, res) => {
  try {
    const wishlist = await wishlistService.clearWishlist(req.user._id);
    return res.status(200).json({
      success: true,
      message: 'Wishlist cleared successfully',
      data: { wishlist },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

module.exports = {
  getWishlist,
  addItem,
  removeItem,
  clearWishlist,
};
