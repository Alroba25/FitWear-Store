const { z } = require('zod');
const mongoose = require('mongoose');

const objectIdSchema = z
  .string({ error: 'ID is required' })
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid MongoDB ObjectId',
  });

const createShippingZoneSchema = z.object({
  governorate: z
    .string({ error: 'Governorate is required' })
    .trim()
    .min(2, 'Governorate must be at least 2 characters long')
    .max(100, 'Governorate must not exceed 100 characters'),
  shippingCost: z
    .number({ error: 'Shipping cost is required' })
    .finite('Shipping cost must be a valid number')
    .min(0, 'Shipping cost must be 0 or greater'),
  isActive: z.boolean().optional(),
  estimatedDelivery: z
    .string({ error: 'Estimated delivery is required' })
    .trim()
    .min(2, 'Estimated delivery is required')
    .max(100, 'Estimated delivery must not exceed 100 characters'),
});

const updateShippingZoneSchema = z
  .object({
    governorate: z
      .string()
      .trim()
      .min(2, 'Governorate must be at least 2 characters long')
      .max(100, 'Governorate must not exceed 100 characters')
      .optional(),
    shippingCost: z
      .number()
      .finite('Shipping cost must be a valid number')
      .min(0, 'Shipping cost must be 0 or greater')
      .optional(),
    isActive: z.boolean().optional(),
    estimatedDelivery: z
      .string()
      .trim()
      .min(2, 'Estimated delivery must be at least 2 characters long')
      .max(100, 'Estimated delivery must not exceed 100 characters')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const shippingZoneIdParamSchema = z.object({
  id: objectIdSchema,
});

const getShippingZonesQuerySchema = z.object({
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
  createShippingZoneSchema,
  updateShippingZoneSchema,
  shippingZoneIdParamSchema,
  getShippingZonesQuerySchema,
  validateBody,
  validateParams,
  validateQuery,
};
