const { z } = require('zod');
const mongoose = require('mongoose');
const { ORDER_STATUSES } = require('./order.model');

const objectIdSchema = z
  .string({ error: 'ID is required' })
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid MongoDB ObjectId',
  });

const shippingAddressSchema = z.object({
  fullName: z
    .string({ error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters long')
    .max(100, 'Full name must not exceed 100 characters'),
  phone: z
    .string({ error: 'Phone number is required' })
    .trim()
    .min(7, 'Phone number must be at least 7 characters long')
    .max(20, 'Phone number must not exceed 20 characters'),
  governorate: z
    .string({ error: 'Governorate is required' })
    .trim()
    .min(2, 'Governorate is required')
    .max(100, 'Governorate must not exceed 100 characters'),
  city: z
    .string({ error: 'City is required' })
    .trim()
    .min(2, 'City is required')
    .max(100, 'City must not exceed 100 characters'),
  street: z
    .string({ error: 'Street is required' })
    .trim()
    .min(2, 'Street is required')
    .max(200, 'Street must not exceed 200 characters'),
  building: z
    .string({ error: 'Building is required' })
    .trim()
    .min(1, 'Building is required')
    .max(100, 'Building must not exceed 100 characters'),
  apartment: z.string().trim().max(50).optional(),
  additionalDetails: z.string().trim().max(500).optional(),
});

const checkoutSchema = z.object({
  shippingZoneId: objectIdSchema,
  shippingAddress: shippingAddressSchema,
});

const rejectOrderSchema = z.object({
  rejectionReason: z
    .string({ error: 'Rejection reason is required' })
    .trim()
    .min(3, 'Rejection reason must be at least 3 characters long')
    .max(500, 'Rejection reason must not exceed 500 characters'),
});

const cancelOrderSchema = z
  .object({
    cancellationReason: z
      .string()
      .trim()
      .min(3, 'Cancellation reason must be at least 3 characters long')
      .max(500, 'Cancellation reason must not exceed 500 characters')
      .optional(),
  })
  .optional()
  .default({});

const orderIdParamSchema = z.object({
  id: objectIdSchema,
});

const getOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  status: z.enum(ORDER_STATUSES).optional(),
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
  checkoutSchema,
  rejectOrderSchema,
  cancelOrderSchema,
  orderIdParamSchema,
  getOrdersQuerySchema,
  validateBody,
  validateParams,
  validateQuery,
};
