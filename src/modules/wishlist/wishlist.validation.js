const { z } = require('zod');
const mongoose = require('mongoose');

const objectIdSchema = z
  .string({ error: 'Product ID is required' })
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid MongoDB ObjectId',
  });

const addWishlistItemSchema = z.object({
  productId: objectIdSchema,
});

const wishlistProductIdParamSchema = z.object({
  productId: objectIdSchema,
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

module.exports = {
  addWishlistItemSchema,
  wishlistProductIdParamSchema,
  validateBody,
  validateParams,
};
