const mongoose = require('mongoose');
const Category = require('./category.model');
const Product = require('../products/product.model');

const CATEGORY_CACHE_TTL_MS = 30 * 1000;
let cachedPublicCategories = null;
let cachedPublicCategoriesExpiresAt = 0;

const invalidateCategoryCache = () => {
  cachedPublicCategories = null;
  cachedPublicCategoriesExpiresAt = 0;
};

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const generateSlug = (name) => {
  const slug = name
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!slug) {
    throw createAppError(
      'Category name must contain alphanumeric characters to generate a valid slug',
      400
    );
  }

  return slug;
};

const ensureValidObjectId = (id, label = 'Category ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createAppError(`Invalid ${label}`, 400);
  }
};

const ensureParentExists = async (parentId) => {
  if (!parentId) {
    return;
  }

  ensureValidObjectId(parentId, 'parent category ID');

  const parent = await Category.findById(parentId).select('_id').lean();
  if (!parent) {
    throw createAppError('Parent category not found', 404);
  }
};

const ensureNoCircularParent = async (categoryId, newParentId) => {
  if (!newParentId) {
    return;
  }

  const categoryIdStr = categoryId.toString();
  if (categoryIdStr === newParentId.toString()) {
    throw createAppError('A category cannot be its own parent', 400);
  }

  let currentParentId = newParentId;
  const visited = new Set([categoryIdStr]);

  while (currentParentId) {
    const currentIdStr = currentParentId.toString();
    if (visited.has(currentIdStr)) {
      throw createAppError(
        'Circular parent relationship detected: a category cannot be moved under itself or one of its descendants',
        400
      );
    }

    visited.add(currentIdStr);

    const parentDoc = await Category.findById(currentParentId)
      .select('parentCategory')
      .lean();

    if (!parentDoc) {
      break;
    }

    currentParentId = parentDoc.parentCategory;
  }
};

const createCategory = async (payload) => {
  const slug = generateSlug(payload.name);

  const existingCategory = await Category.findOne({ slug }).select('_id').lean();
  if (existingCategory) {
    throw createAppError('A category with this slug already exists', 409);
  }

  const parentCategory = payload.parentCategory ?? null;
  if (parentCategory) {
    await ensureParentExists(parentCategory);
  }

  try {
    const category = await Category.create({
      name: payload.name,
      slug,
      description: payload.description,
      image: payload.image,
      parentCategory,
      isActive: payload.isActive ?? true,
      sortOrder: payload.sortOrder ?? 0,
    });

    await category.populate('parentCategory', 'name slug');
    invalidateCategoryCache();
    return category;
  } catch (error) {
    if (error.code === 11000) {
      throw createAppError('A category with this slug already exists', 409);
    }
    throw error;
  }
};

const getCategories = async ({ parentCategory, includeInactive = false } = {}) => {
  const isDefaultPublicList =
    !includeInactive && parentCategory === undefined;

  if (
    isDefaultPublicList &&
    cachedPublicCategories &&
    Date.now() < cachedPublicCategoriesExpiresAt
  ) {
    return cachedPublicCategories;
  }

  const filter = {};

  if (!includeInactive) {
    filter.isActive = true;
  }

  if (parentCategory === 'null' || parentCategory === null) {
    filter.parentCategory = null;
  } else if (parentCategory !== undefined) {
    ensureValidObjectId(parentCategory, 'parent category ID');
    filter.parentCategory = parentCategory;
  }

  const categories = await Category.find(filter)
    .sort({ sortOrder: 1, name: 1 })
    .populate('parentCategory', 'name slug')
    .lean();

  if (isDefaultPublicList) {
    cachedPublicCategories = categories;
    cachedPublicCategoriesExpiresAt = Date.now() + CATEGORY_CACHE_TTL_MS;
  }

  return categories;
};

const getCategoryById = async (id, { includeInactive = false } = {}) => {
  ensureValidObjectId(id);

  const filter = { _id: id };
  if (!includeInactive) {
    filter.isActive = true;
  }

  const category = await Category.findOne(filter)
    .populate('parentCategory', 'name slug')
    .lean();

  if (!category) {
    throw createAppError('Category not found', 404);
  }

  return category;
};

const updateCategory = async (id, payload) => {
  ensureValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw createAppError('Category not found', 404);
  }

  if (payload.name !== undefined && payload.name !== category.name) {
    const newSlug = generateSlug(payload.name);
    const duplicate = await Category.findOne({
      slug: newSlug,
      _id: { $ne: category._id },
    })
      .select('_id')
      .lean();

    if (duplicate) {
      throw createAppError('A category with this slug already exists', 409);
    }

    category.name = payload.name;
    category.slug = newSlug;
  }

  if (payload.parentCategory !== undefined) {
    if (payload.parentCategory === null) {
      category.parentCategory = null;
    } else {
      await ensureParentExists(payload.parentCategory);
      await ensureNoCircularParent(category._id, payload.parentCategory);
      category.parentCategory = payload.parentCategory;
    }
  }

  if (payload.description !== undefined) {
    category.description = payload.description === null ? undefined : payload.description;
  }

  if (payload.image !== undefined) {
    category.image = payload.image === null ? undefined : payload.image;
  }

  if (payload.isActive !== undefined) {
    category.isActive = payload.isActive;
  }

  if (payload.sortOrder !== undefined) {
    category.sortOrder = payload.sortOrder;
  }

  try {
    await category.save();
    await category.populate('parentCategory', 'name slug');
    invalidateCategoryCache();
    return category;
  } catch (error) {
    if (error.code === 11000) {
      throw createAppError('A category with this slug already exists', 409);
    }
    throw error;
  }
};

const deleteCategory = async (id) => {
  ensureValidObjectId(id);

  const category = await Category.findById(id);
  if (!category) {
    throw createAppError('Category not found', 404);
  }

  const childCount = await Category.countDocuments({ parentCategory: category._id });
  if (childCount > 0) {
    throw createAppError(
      'Cannot delete category because it has child categories. Please delete or reassign child categories first.',
      409
    );
  }

  const hasProducts = await Product.exists({ category: category._id });
  if (hasProducts) {
    throw createAppError(
      'Cannot delete category because products reference it. Please reassign or remove those products first.',
      409
    );
  }

  await category.deleteOne();
  invalidateCategoryCache();

  return {
    id: category._id,
    name: category.name,
    slug: category.slug,
  };
};

module.exports = {
  generateSlug,
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
