const { z } = require('zod');
const mongoose = require('mongoose');

const objectIdSchema = z
  .string({ error: 'ID is required' })
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid MongoDB ObjectId',
  });

const createCategorySchema = z.object({
  name: z
    .string({ error: 'Category name is required' })
    .trim()
    .min(2, 'Category name must be at least 2 characters long')
    .max(100, 'Category name must not exceed 100 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must not exceed 1000 characters')
    .optional(),
  image: z
    .string()
    .trim()
    .max(500, 'Image URL must not exceed 500 characters')
    .optional(),
  parentCategory: objectIdSchema.nullable().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z
    .number()
    .int('Sort order must be an integer')
    .min(0, 'Sort order must be 0 or greater')
    .optional(),
});

const updateCategorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Category name must be at least 2 characters long')
      .max(100, 'Category name must not exceed 100 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, 'Description must not exceed 1000 characters')
      .nullable()
      .optional(),
    image: z
      .string()
      .trim()
      .max(500, 'Image URL must not exceed 500 characters')
      .nullable()
      .optional(),
    parentCategory: objectIdSchema.nullable().optional(),
    isActive: z.boolean().optional(),
    sortOrder: z
      .number()
      .int('Sort order must be an integer')
      .min(0, 'Sort order must be 0 or greater')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const categoryIdParamSchema = z.object({
  id: objectIdSchema,
});

const getCategoriesQuerySchema = z.object({
  parentCategory: z.union([z.literal('null'), objectIdSchema]).optional(),
  includeInactive: z.enum(['true', 'false']).optional(),
});

const getCategoryByIdQuerySchema = z.object({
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
  createCategorySchema,
  updateCategorySchema,
  categoryIdParamSchema,
  getCategoriesQuerySchema,
  getCategoryByIdQuerySchema,
  validateBody,
  validateParams,
  validateQuery,
};
