const productService = require('./product.service');

const handleControllerError = (res, error) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`Product controller error: ${error.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

const createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(req.body);

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getProducts = async (req, res) => {
  try {
    const query = req.validatedQuery || {};
    const includeInactive = query.includeInactive === 'true';

    const result = await productService.getProducts({
      page: query.page,
      limit: query.limit,
      search: query.search,
      category: query.category,
      isFeatured: query.isFeatured,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      size: query.size,
      color: query.color,
      sort: query.sort,
      includeInactive,
    });

    return res.status(200).json({
      success: true,
      count: result.products.length,
      pagination: result.pagination,
      data: { products: result.products },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const query = req.validatedQuery || {};
    const includeInactive = query.includeInactive === 'true';

    const product = await productService.getProductById(id, {
      includeInactive,
    });

    return res.status(200).json({
      success: true,
      data: { product },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const product = await productService.updateProduct(id, req.body);

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: { product },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const updateProductStatus = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const { isActive } = req.body;
    const product = await productService.updateProductStatus(id, isActive);

    return res.status(200).json({
      success: true,
      message: `Product ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: { product },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const deletedProduct = await productService.deleteProduct(id);

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      data: { product: deletedProduct },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const uploadProductImages = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const alt = req.body && typeof req.body.alt === 'string' ? req.body.alt : undefined;
    const product = await productService.uploadProductImages(id, req.files, alt);

    return res.status(200).json({
      success: true,
      message: 'Product images uploaded successfully',
      data: { product },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const deleteProductImage = async (req, res) => {
  try {
    const { id, imageId } = req.validatedParams;
    const product = await productService.deleteProductImage(id, imageId);

    return res.status(200).json({
      success: true,
      message: 'Product image deleted successfully',
      data: { product },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  updateProductStatus,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
};
