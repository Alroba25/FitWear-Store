const { z } = require('zod');
const mongoose = require('mongoose');

const objectIdSchema = z
  .string({ error: 'Notification ID is required' })
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid MongoDB ObjectId',
  });

const notificationIdParamSchema = z.object({
  id: objectIdSchema,
});

const listNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  isRead: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
});

const formatZodErrors = (error) =>
  error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));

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
  notificationIdParamSchema,
  listNotificationsQuerySchema,
  validateParams,
  validateQuery,
};
