const { z } = require('zod');
const { SUPPORTED_LANGUAGES, SUPPORTED_THEMES } = require('./settings.model');

const notificationsUpdateSchema = z
  .object({
    orderActivity: z.boolean().optional(),
    cartAndStock: z.boolean().optional(),
    accountFeedback: z.boolean().optional(),
    adminActions: z.boolean().optional(),
  })
  .strict();

const updateSettingsSchema = z
  .object({
    defaultLanguage: z
      .enum(SUPPORTED_LANGUAGES, {
        error: 'Default language must be either "en" or "ar"',
      })
      .optional(),
    defaultTheme: z
      .enum(SUPPORTED_THEMES, {
        error: 'Default theme must be "light", "dark", or "system"',
      })
      .optional(),
    notifications: notificationsUpdateSchema.optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.defaultLanguage !== undefined ||
      data.defaultTheme !== undefined ||
      (data.notifications !== undefined &&
        Object.keys(data.notifications).length > 0),
    {
      message: 'At least one valid setting field must be provided',
    }
  );

const formatZodErrors = (error) =>
  error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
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

module.exports = {
  updateSettingsSchema,
  validateBody,
};
