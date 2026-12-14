const express = require('express');
const settingsController = require('./settings.controller');
const {
  updateSettingsSchema,
  validateBody,
} = require('./settings.validation');
const authenticate = require('../../middlewares/auth.middleware');
const authorizeRoles = require('../../middlewares/role.middleware');
const { uploadStoreLogo } = require('../../middlewares/upload.middleware');

const router = express.Router();

// Public non-sensitive store settings (logo URL, defaultLanguage, defaultTheme)
router.get('/public', settingsController.getPublicSettings);

// Admin-only full settings retrieval & mutations
router.get(
  '/',
  authenticate,
  authorizeRoles('admin'),
  settingsController.getAdminSettings
);

router.patch(
  '/',
  authenticate,
  authorizeRoles('admin'),
  validateBody(updateSettingsSchema),
  settingsController.updateStoreSettings
);

router.post(
  '/logo',
  authenticate,
  authorizeRoles('admin'),
  uploadStoreLogo,
  settingsController.uploadStoreLogo
);

router.delete(
  '/logo',
  authenticate,
  authorizeRoles('admin'),
  settingsController.restoreDefaultLogo
);

module.exports = router;
