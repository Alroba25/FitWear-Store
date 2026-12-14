const mongoose = require('mongoose');
const Product = require('./product.model');
const Category = require('../categories/category.model');
const Order = require('../orders/order.model');
const {
  runInTransaction,
  enqueueOutboxEvent,
  triggerOutboxDrain,
} = require('../notifications/notificationOutbox.service');
const { LOW_STOCK_THRESHOLD } = require('../notifications/notification.events');
const cloudinary = require('../../config/cloudinary');
const { ensureCloudinaryConfigured } = require('../../config/cloudinary');

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const roundCurrency = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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
      'Product name must contain alphanumeric characters to generate a valid slug',
      400
    );
  }

  return slug;
};

const ensureValidObjectId = (id, label = 'Product ID') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw createAppError(`Invalid ${label}`, 400);
  }
};

const ensureActiveCategoryExists = async (categoryId) => {
  ensureValidObjectId(categoryId, 'category ID');

  const category = await Category.findById(categoryId)
    .select('_id isActive')
    .lean();

  if (!category) {
    throw createAppError('Referenced category not found', 404);
  }

  if (!category.isActive) {
    throw createAppError('Referenced category is inactive', 400);
  }
};

const validateVariants = (variants) => {
  if (!Array.isArray(variants) || variants.length === 0) {
    throw createAppError('At least one product variant is required', 400);
  }

  const seenCombinations = new Set();
  const seenSkus = new Set();

  for (const variant of variants) {
    const sizeKey = variant.size.trim().toLowerCase();
    const colorKey = variant.color.trim().toLowerCase();
    const comboKey = `${sizeKey}::${colorKey}`;

    if (seenCombinations.has(comboKey)) {
      throw createAppError(
        `Duplicate variant combination for size "${variant.size}" and color "${variant.color}"`,
        400
      );
    }
    seenCombinations.add(comboKey);

    const skuKey = variant.sku.trim().toLowerCase();
    if (seenSkus.has(skuKey)) {
      throw createAppError(
        `Duplicate SKU "${variant.sku}" within the same product`,
        400
      );
    }
    seenSkus.add(skuKey);
  }
};

const validateDiscount = (discount, variants) => {
  if (!discount) {
    return;
  }

  if (typeof discount.value !== 'number' || discount.value <= 0) {
    throw createAppError('Discount value must be greater than 0', 400);
  }

  if (discount.type === 'percentage' && discount.value > 100) {
    throw createAppError('Percentage discount cannot exceed 100', 400);
  }

  if (discount.startDate && discount.endDate) {
    const start = new Date(discount.startDate);
    const end = new Date(discount.endDate);
    if (start >= end) {
      throw createAppError('Discount startDate must be earlier than endDate', 400);
    }
  }

  if (discount.type === 'fixed' && Array.isArray(variants)) {
    for (const variant of variants) {
      if (discount.value > variant.price) {
        throw createAppError(
          `Fixed discount (${discount.value}) cannot exceed the original variant price (${variant.price}) for SKU "${variant.sku}"`,
          400
        );
      }
    }
  }
};

const isDiscountCurrentlyActive = (discount, now = new Date()) => {
  if (!discount || discount.isActive === false) {
    return false;
  }

  if (discount.startDate && now < new Date(discount.startDate)) {
    return false;
  }

  if (discount.endDate && now > new Date(discount.endDate)) {
    return false;
  }

  return true;
};

const calculateVariantPricing = (originalPrice, discount, now = new Date()) => {
  const safeOriginalPrice = roundCurrency(Math.max(0, originalPrice));

  if (!isDiscountCurrentlyActive(discount, now)) {
    return {
      originalPrice: safeOriginalPrice,
      discountAmount: 0,
      finalPrice: safeOriginalPrice,
      discountPercentage: 0,
    };
  }

  let discountAmount = 0;
  let discountPercentage = 0;

  if (discount.type === 'percentage') {
    const clampedPercent = Math.min(100, Math.max(0, discount.value));
    discountAmount = roundCurrency((safeOriginalPrice * clampedPercent) / 100);
    discountPercentage = roundCurrency(clampedPercent);
  } else if (discount.type === 'fixed') {
    discountAmount = roundCurrency(Math.min(safeOriginalPrice, Math.max(0, discount.value)));
    discountPercentage =
      safeOriginalPrice > 0
        ? roundCurrency((discountAmount / safeOriginalPrice) * 100)
        : 0;
  }

  const finalPrice = roundCurrency(Math.max(0, safeOriginalPrice - discountAmount));

  return {
    originalPrice: safeOriginalPrice,
    discountAmount,
    finalPrice,
    discountPercentage,
  };
};

const formatProductWithPricing = (productDoc, now = new Date()) => {
  const product =
    typeof productDoc.toObject === 'function'
      ? productDoc.toObject()
      : { ...productDoc };

  const discountApplied = isDiscountCurrentlyActive(product.discount, now);

  const variants = (product.variants || []).map((variant) => {
    const pricing = calculateVariantPricing(variant.price, product.discount, now);
    return {
      ...variant,
      originalPrice: pricing.originalPrice,
      discountAmount: pricing.discountAmount,
      finalPrice: pricing.finalPrice,
      discountPercentage: pricing.discountPercentage,
    };
  });

  return {
    ...product,
    discountApplied,
    variants,
  };
};

const ensureProductNotReferencedByOrders = async (productId) => {
  const isReferenced = await Order.exists({ 'items.product': productId });
  if (isReferenced) {
    throw createAppError(
      'Cannot delete product because it is referenced by existing orders. Deactivate it instead.',
      409
    );
  }
};

const uploadBufferToCloudinary = (file, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            createAppError('Failed to upload image to cloud storage', 502)
          );
        }
        return resolve(result);
      }
    );

    stream.end(file.buffer);
  });

const destroyCloudinaryImage = async (publicId) => {
  ensureCloudinaryConfigured();

  let result;
  try {
    result = await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });
  } catch (_error) {
    throw createAppError('Failed to delete image from cloud storage', 502);
  }

  if (!result || (result.result !== 'ok' && result.result !== 'not found')) {
    throw createAppError('Failed to delete image from cloud storage', 502);
  }
};

const uploadProductImages = async (productId, files, altText) => {
  ensureValidObjectId(productId);

  if (!Array.isArray(files) || files.length === 0) {
    throw createAppError('At least one image file is required', 400);
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw createAppError('Product not found', 404);
  }

  ensureCloudinaryConfigured();

  const folder = `fitwear/products/${product._id}`;
  const uploadedImages = [];

  try {
    for (const file of files) {
      const result = await uploadBufferToCloudinary(file, folder);
      uploadedImages.push({
        url: result.secure_url,
        publicId: result.public_id,
        alt:
          typeof altText === 'string' && altText.trim().length > 0
            ? altText.trim()
            : product.name,
      });
    }
  } catch (error) {
    // Best-effort cleanup of any images uploaded in this batch before the failure
    await Promise.allSettled(
      uploadedImages.map((img) =>
        cloudinary.uploader.destroy(img.publicId, { resource_type: 'image' })
      )
    );
    throw error;
  }

  product.images.push(...uploadedImages);

  try {
    await product.save();
  } catch (error) {
    await Promise.allSettled(
      uploadedImages.map((img) =>
        cloudinary.uploader.destroy(img.publicId, { resource_type: 'image' })
      )
    );
    throw error;
  }

  await product.populate('category', 'name slug');
  return formatProductWithPricing(product);
};

const deleteProductImage = async (productId, imageId) => {
  ensureValidObjectId(productId);
  ensureValidObjectId(imageId, 'image ID');

  const product = await Product.findById(productId);
  if (!product) {
    throw createAppError('Product not found', 404);
  }

  const imageIndex = product.images.findIndex(
    (img) => img._id && img._id.toString() === imageId.toString()
  );
  if (imageIndex === -1) {
    throw createAppError('Product image not found', 404);
  }

  const targetImage = product.images[imageIndex];

  if (targetImage.publicId) {
    await destroyCloudinaryImage(targetImage.publicId);
  }

  product.images.splice(imageIndex, 1);
  await product.save();
  await product.populate('category', 'name slug');

  return formatProductWithPricing(product);
};

const createProduct = async (payload) => {
  const slug = generateSlug(payload.name);

  const existingProduct = await Product.findOne({ slug }).select('_id').lean();
  if (existingProduct) {
    throw createAppError('A product with this slug already exists', 409);
  }

  await ensureActiveCategoryExists(payload.category);
  validateVariants(payload.variants);
  validateDiscount(payload.discount, payload.variants);

  try {
    const product = await Product.create({
      name: payload.name,
      slug,
      description: payload.description,
      category: payload.category,
      images: payload.images || [],
      variants: payload.variants,
      discount: payload.discount ?? null,
      isFeatured: payload.isFeatured ?? false,
      isActive: payload.isActive ?? true,
    });

    await product.populate('category', 'name slug');
    return formatProductWithPricing(product);
  } catch (error) {
    if (error.code === 11000) {
      throw createAppError('A product with this slug already exists', 409);
    }
    throw error;
  }
};

const getProductMinFinalPrice = (formattedProduct) => {
  if (!formattedProduct.variants || formattedProduct.variants.length === 0) {
    return 0;
  }
  return Math.min(...formattedProduct.variants.map((v) => v.finalPrice));
};

const getProductMaxFinalPrice = (formattedProduct) => {
  if (!formattedProduct.variants || formattedProduct.variants.length === 0) {
    return 0;
  }
  return Math.max(...formattedProduct.variants.map((v) => v.finalPrice));
};

const getProducts = async ({
  page = 1,
  limit = 12,
  search,
  category,
  isFeatured,
  minPrice,
  maxPrice,
  size,
  color,
  sort = 'newest',
  includeInactive = false,
} = {}) => {
  const filter = {};

  if (!includeInactive) {
    filter.isActive = true;
  }

  if (search) {
    filter.name = { $regex: escapeRegex(search), $options: 'i' };
  }

  if (category) {
    ensureValidObjectId(category, 'category ID');
    filter.category = category;
  }

  if (isFeatured === 'true' || isFeatured === true) {
    filter.isFeatured = true;
  } else if (isFeatured === 'false' || isFeatured === false) {
    filter.isFeatured = false;
  }

  const variantMatch = {};
  if (size) {
    variantMatch.size = { $regex: `^${escapeRegex(size)}$`, $options: 'i' };
  }
  if (color) {
    variantMatch.color = { $regex: `^${escapeRegex(color)}$`, $options: 'i' };
  }
  if (Object.keys(variantMatch).length > 0) {
    filter.variants = { $elemMatch: variantMatch };
  }

  const now = new Date();
  const canPaginateInDb =
    minPrice === undefined &&
    maxPrice === undefined &&
    (sort === 'newest' || sort === 'oldest');

  if (canPaginateInDb) {
    const sortDirection = sort === 'oldest' ? 1 : -1;
    const skip = (page - 1) * limit;

    const [rawProducts, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: sortDirection })
        .skip(skip)
        .limit(limit)
        .populate('category', 'name slug')
        .lean(),
      Product.countDocuments(filter),
    ]);

    return {
      products: rawProducts.map((doc) => formatProductWithPricing(doc, now)),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  const rawProducts = await Product.find(filter)
    .populate('category', 'name slug')
    .lean();

  let formattedProducts = rawProducts.map((doc) => formatProductWithPricing(doc, now));

  if (minPrice !== undefined || maxPrice !== undefined) {
    formattedProducts = formattedProducts.filter((product) =>
      product.variants.some((variant) => {
        if (size && variant.size.toLowerCase() !== size.toLowerCase()) {
          return false;
        }
        if (color && variant.color.toLowerCase() !== color.toLowerCase()) {
          return false;
        }
        if (minPrice !== undefined && variant.finalPrice < minPrice) {
          return false;
        }
        if (maxPrice !== undefined && variant.finalPrice > maxPrice) {
          return false;
        }
        return true;
      })
    );
  }

  if (sort === 'oldest') {
    formattedProducts.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  } else if (sort === 'price_asc') {
    formattedProducts.sort(
      (a, b) => getProductMinFinalPrice(a) - getProductMinFinalPrice(b)
    );
  } else if (sort === 'price_desc') {
    formattedProducts.sort(
      (a, b) => getProductMaxFinalPrice(b) - getProductMaxFinalPrice(a)
    );
  } else {
    formattedProducts.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const total = formattedProducts.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;
  const paginatedProducts = formattedProducts.slice(startIndex, startIndex + limit);

  return {
    products: paginatedProducts,
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  };
};

const getProductById = async (id, { includeInactive = false } = {}) => {
  ensureValidObjectId(id);

  const filter = { _id: id };
  if (!includeInactive) {
    filter.isActive = true;
  }

  const product = await Product.findOne(filter)
    .populate('category', 'name slug')
    .lean();
  if (!product) {
    throw createAppError('Product not found', 404);
  }

  return formatProductWithPricing(product);
};

const updateProduct = async (id, payload) => {
  ensureValidObjectId(id);

  const product = await Product.findById(id);
  if (!product) {
    throw createAppError('Product not found', 404);
  }

  if (payload.name !== undefined && payload.name !== product.name) {
    const newSlug = generateSlug(payload.name);
    const duplicate = await Product.findOne({
      slug: newSlug,
      _id: { $ne: product._id },
    })
      .select('_id')
      .lean();

    if (duplicate) {
      throw createAppError('A product with this slug already exists', 409);
    }

    product.name = payload.name;
    product.slug = newSlug;
  }

  if (payload.category !== undefined) {
    await ensureActiveCategoryExists(payload.category);
    product.category = payload.category;
  }

  if (payload.variants !== undefined) {
    validateVariants(payload.variants);
  }

  const effectiveVariants =
    payload.variants !== undefined ? payload.variants : product.variants;
  const effectiveDiscount =
    payload.discount !== undefined ? payload.discount : product.discount;

  if (payload.discount !== undefined || payload.variants !== undefined) {
    validateDiscount(effectiveDiscount, effectiveVariants);
  }

  if (payload.description !== undefined) {
    product.description = payload.description;
  }

  if (payload.images !== undefined) {
    product.images = payload.images;
  }

  const previousStockBySku = new Map(
    (product.variants || []).map((v) => [
      String(v.sku || '').toLowerCase(),
      Number(v.stock),
    ])
  );

  if (payload.variants !== undefined) {
    product.variants = payload.variants;
  }

  if (payload.discount !== undefined) {
    product.discount = payload.discount;
  }

  if (payload.isFeatured !== undefined) {
    product.isFeatured = payload.isFeatured;
  }

  if (payload.isActive !== undefined) {
    product.isActive = payload.isActive;
  }

  const alertableTransitions =
    payload.variants !== undefined
      ? (product.variants || [])
          .map((variant) => {
            const prev = previousStockBySku.get(
              String(variant.sku || '').toLowerCase()
            );
            const next = Number(variant.stock);
            if (typeof prev !== 'number' || next >= prev) return null;
            const crossedOutOfStock = prev > 0 && next === 0;
            const crossedLowStock =
              prev > LOW_STOCK_THRESHOLD &&
              next > 0 &&
              next <= LOW_STOCK_THRESHOLD;
            if (!crossedOutOfStock && !crossedLowStock) return null;
            return {
              productId: product._id.toString(),
              productName: product.name,
              sku: variant.sku,
              previousStock: prev,
              nextStock: next,
            };
          })
          .filter(Boolean)
      : [];

  try {
    if (alertableTransitions.length > 0) {
      const fingerprint = alertableTransitions
        .map((t) => `${t.sku}:${t.previousStock}->${t.nextStock}`)
        .sort()
        .join('|');

      await runInTransaction(async (session) => {
        await product.save({ session });
        await enqueueOutboxEvent(
          {
            eventType: 'inventory_transitions',
            eventKey: `inventory_product_update:${product._id}:${fingerprint}`,
            payload: {
              transitions: alertableTransitions,
            },
          },
          { session }
        );
      });

      triggerOutboxDrain();
    } else {
      await product.save();
    }

    await product.populate('category', 'name slug');
    return formatProductWithPricing(product);
  } catch (error) {
    if (error.code === 11000) {
      throw createAppError('A product with this slug already exists', 409);
    }
    throw error;
  }
};

const updateProductStatus = async (id, isActive) => {
  ensureValidObjectId(id);

  const product = await Product.findById(id);
  if (!product) {
    throw createAppError('Product not found', 404);
  }

  product.isActive = isActive;
  await product.save();
  await product.populate('category', 'name slug');

  return formatProductWithPricing(product);
};

const deleteProduct = async (id) => {
  ensureValidObjectId(id);

  const product = await Product.findById(id);
  if (!product) {
    throw createAppError('Product not found', 404);
  }

  await ensureProductNotReferencedByOrders(product._id);

  const cloudinaryImages = (product.images || []).filter((img) =>
    Boolean(img.publicId)
  );
  if (cloudinaryImages.length > 0) {
    ensureCloudinaryConfigured();
    for (const image of cloudinaryImages) {
      await destroyCloudinaryImage(image.publicId);
    }
  }

  await product.deleteOne();

  return {
    id: product._id,
    name: product.name,
    slug: product.slug,
  };
};

module.exports = {
  generateSlug,
  isDiscountCurrentlyActive,
  calculateVariantPricing,
  formatProductWithPricing,
  ensureProductNotReferencedByOrders,
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  updateProductStatus,
  deleteProduct,
  uploadProductImages,
  deleteProductImage,
};
