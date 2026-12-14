const categoryService = require('./category.service');

const handleControllerError = (res, error) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`Category controller error: ${error.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

const createCategory = async (req, res) => {
  try {
    const category = await categoryService.createCategory(req.body);

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { category },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getCategories = async (req, res) => {
  try {
    const query = req.validatedQuery || {};
    const includeInactive = query.includeInactive === 'true';

    const categories = await categoryService.getCategories({
      parentCategory: query.parentCategory,
      includeInactive,
    });

    return res.status(200).json({
      success: true,
      count: categories.length,
      data: { categories },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const query = req.validatedQuery || {};
    const includeInactive = query.includeInactive === 'true';

    const category = await categoryService.getCategoryById(id, {
      includeInactive,
    });

    return res.status(200).json({
      success: true,
      data: { category },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const category = await categoryService.updateCategory(id, req.body);

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: { category },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const deletedCategory = await categoryService.deleteCategory(id);

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
      data: { category: deletedCategory },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
