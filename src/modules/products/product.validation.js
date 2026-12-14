const { z } = require('zod');
const mongoose = require('mongoose');

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const objectIdSchema = z
  .string({ error: 'ID is required' })
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid MongoDB ObjectId',
  });

const imageSchema = z.object({
  url: z
    .string({ error: 'Image URL is required' })
    .trim()
    .min(1, 'Image URL is required')
    .max(1000, 'Image URL is too long'),
  publicId: z.string().trim().max(300).optional(),
  alt: z.string().trim().max(200).optional(),
});

const variantSchema = z.object({
  size: z
    .string({ error: 'Variant size is required' })
    .trim()
    .min(1, 'Variant size is required')
    .max(50, 'Variant size must not exceed 50 characters'),
  color: z
    .string({ error: 'Variant color is required' })
    .trim()
    .min(1, 'Variant color is required')
    .max(50, 'Variant color must not exceed 50 characters'),
  colorCode: z
    .string()
    .trim()
    .regex(HEX_COLOR_REGEX, 'Color code must be a valid HEX color (e.g. #000000)')
    .optional(),
  price: z
    .number({ error: 'Variant price is required' })
    .min(0, 'Variant price must be 0 or greater'),
  stock: z
    .number({ error: 'Variant stock must be a number' })
    .int('Variant stock must be an integer')
    .min(0, 'Variant stock must be 0 or greater')
    .default(0),
  sku: z
    .string({ error: 'Variant SKU is required' })
    .trim()
    .min(1, 'Variant SKU is required')
    .max(100, 'Variant SKU must not exceed 100 characters'),
});

const discountSchema = z
  .object({
    type: z.enum(['percentage', 'fixed'], {
      error: 'Discount type must be either percentage or fixed',
    }),
    value: z
      .number({ error: 'Discount value is required' })
      .gt(0, 'Discount value must be greater than 0'),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    isActive: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'percentage' && data.value > 100) {
      ctx.addIssue({
        code: 'custom',
        path: ['value'],
        message: 'Percentage discount cannot exceed 100',
      });
    }

    if (data.startDate && data.endDate && data.startDate >= data.endDate) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'Discount startDate must be earlier than endDate',
      });
    }
  });

const createProductSchema = z.object({
  name: z
    .string({ error: 'Product name is required' })
    .trim()
    .min(2, 'Product name must be at least 2 characters long')
    .max(150, 'Product name must not exceed 150 characters'),
  description: z
    .string({ error: 'Product description is required' })
    .trim()
    .min(5, 'Product description must be at least 5 characters long')
    .max(5000, 'Product description must not exceed 5000 characters'),
  category: objectIdSchema,
  images: z.array(imageSchema).optional(),
  variants: z
    .array(variantSchema)
    .min(1, 'At least one product variant is required'),
  discount: discountSchema.nullable().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

const updateProductSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Product name must be at least 2 characters long')
      .max(150, 'Product name must not exceed 150 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .min(5, 'Product description must be at least 5 characters long')
      .max(5000, 'Product description must not exceed 5000 characters')
      .optional(),
    category: objectIdSchema.optional(),
    images: z.array(imageSchema).optional(),
    variants: z
      .array(variantSchema)
      .min(1, 'At least one product variant is required')
      .optional(),
    discount: discountSchema.nullable().optional(),
    isFeatured: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const updateProductStatusSchema = z.object({
  isActive: z.boolean({ error: 'isActive must be a boolean' }),
});

const productIdParamSchema = z.object({
  id: objectIdSchema,
});

const productImageParamsSchema = z.object({
  id: objectIdSchema,
  imageId: objectIdSchema,
});

const getProductsQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1, 'Page must be at least 1').optional(),
    limit: z.coerce
      .number()
      .int()
      .min(1, 'Limit must be at least 1')
      .max(100, 'Limit must not exceed 100')
      .optional(),
    search: z.string().trim().max(100).optional(),
    category: objectIdSchema.optional(),
    isFeatured: z.enum(['true', 'false']).optional(),
    minPrice: z.coerce.number().min(0, 'minPrice must be 0 or greater').optional(),
    maxPrice: z.coerce.number().min(0, 'maxPrice must be 0 or greater').optional(),
    size: z.string().trim().max(50).optional(),
    color: z.string().trim().max(50).optional(),
    sort: z.enum(['newest', 'oldest', 'price_asc', 'price_desc']).optional(),
    includeInactive: z.enum(['true', 'false']).optional(),
  })
  .refine(
    (data) =>
      !(
        data.minPrice !== undefined &&
        data.maxPrice !== undefined &&
        data.minPrice > data.maxPrice
      ),
    {
      message: 'minPrice cannot be greater than maxPrice',
      path: ['minPrice'],
    }
  );

const getProductByIdQuerySchema = z.object({
  includeInactive: z.enum(['true', 'false']).optional(),
});

const formatZodErrors = (error) =>
  error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));

const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatZodErrors(result.error),
    });
  }

  req.body = result.data;
  return next();
};

const validateParams = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.params);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatZodErrors(result.error),
    });
  }

  req.validatedParams = result.data;
  return next();
};

const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formatZodErrors(result.error),
    });
  }

  req.validatedQuery = result.data;
  return next();
};

module.exports = {
  createProductSchema,
  updateProductSchema,
  updateProductStatusSchema,
  productIdParamSchema,
  productImageParamsSchema,
  getProductsQuerySchema,
  getProductByIdQuerySchema,
  validateBody,
  validateParams,
  validateQuery,
};
