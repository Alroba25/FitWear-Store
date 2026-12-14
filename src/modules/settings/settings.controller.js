const settingsService = require('./settings.service');

const handleControllerError = (res, error, fallbackMessage) => {
  if (error && error.isOperational && error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`${fallbackMessage}: ${error ? error.message : 'Unknown error'}`);
  return res.status(500).json({
    success: false,
    message: fallbackMessage,
  });
};

const getPublicSettings = async (_req, res) => {
  try {
    const settings = await settingsService.getPublicSettings();
    return res.status(200).json({
      success: true,
      data: { settings },
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      'Failed to load public store settings'
    );
  }
};

const getAdminSettings = async (_req, res) => {
  try {
    const settings = await settingsService.getAdminSettings();
    return res.status(200).json({
      success: true,
      data: { settings },
    });
  } catch (error) {
    return handleControllerError(res, error, 'Failed to load store settings');
  }
};

const updateStoreSettings = async (req, res) => {
  try {
    const settings = await settingsService.updateStoreSettings(
      req.body,
      req.user?._id
    );
    return res.status(200).json({
      success: true,
      message: 'Store settings updated successfully',
      data: { settings },
    });
  } catch (error) {
    return handleControllerError(res, error, 'Failed to update store settings');
  }
};

const uploadStoreLogo = async (req, res) => {
  try {
    const settings = await settingsService.uploadStoreLogo(
      req.file,
      req.user?._id
    );
    return res.status(200).json({
      success: true,
      message: 'Store logo updated successfully',
      data: { settings },
    });
  } catch (error) {
    return handleControllerError(res, error, 'Failed to upload store logo');
  }
};

const restoreDefaultLogo = async (req, res) => {
  try {
    const settings = await settingsService.restoreDefaultLogo(req.user?._id);
    return res.status(200).json({
      success: true,
      message: 'Default FitWear logo restored',
      data: { settings },
    });
  } catch (error) {
    return handleControllerError(
      res,
      error,
      'Failed to restore default store logo'
    );
  }
};

module.exports = {
  getPublicSettings,
  getAdminSettings,
  updateStoreSettings,
  uploadStoreLogo,
  restoreDefaultLogo,
};
