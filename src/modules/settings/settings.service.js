const StoreSettings = require('./settings.model');
const cloudinary = require('../../config/cloudinary');
const { ensureCloudinaryConfigured } = require('../../config/cloudinary');

const CACHE_TTL_MS = 60 * 1000;
const LOGO_MIN_DIMENSION_PX = 40;
const LOGO_MAX_DIMENSION_PX = 1600;

let cachedSettingsDoc = null;
let cacheExpiresAt = 0;

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const invalidateSettingsCache = () => {
  cachedSettingsDoc = null;
  cacheExpiresAt = 0;
};

const formatPublicSettings = (doc) => ({
  logo: {
    url: doc?.logo?.url || null,
    width: doc?.logo?.width ?? null,
    height: doc?.logo?.height ?? null,
  },
  defaultLanguage: doc?.defaultLanguage || 'en',
  defaultTheme: doc?.defaultTheme || 'light',
  updatedAt: doc?.updatedAt || null,
});

const formatAdminSettings = (doc) => ({
  logo: {
    url: doc?.logo?.url || null,
    publicId: doc?.logo?.publicId || null,
    width: doc?.logo?.width ?? null,
    height: doc?.logo?.height ?? null,
    updatedAt: doc?.logo?.updatedAt || null,
  },
  defaultLanguage: doc?.defaultLanguage || 'en',
  defaultTheme: doc?.defaultTheme || 'light',
  notifications: {
    orderActivity: doc?.notifications?.orderActivity ?? true,
    cartAndStock: doc?.notifications?.cartAndStock ?? true,
    accountFeedback: doc?.notifications?.accountFeedback ?? true,
    adminActions: doc?.notifications?.adminActions ?? true,
  },
  updatedAt: doc?.updatedAt || null,
});

const getOrCreateSettingsDoc = async () => {
  if (cachedSettingsDoc && Date.now() < cacheExpiresAt) {
    return cachedSettingsDoc;
  }

  let doc = await StoreSettings.findOne({ singletonKey: 'global' }).lean();
  if (!doc) {
    try {
      const created = await StoreSettings.create({ singletonKey: 'global' });
      doc = created.toObject();
    } catch (err) {
      // Handle race condition if two requests initialize the singleton simultaneously
      if (err && err.code === 11000) {
        doc = await StoreSettings.findOne({ singletonKey: 'global' }).lean();
      } else {
        throw err;
      }
    }
  }

  cachedSettingsDoc = doc;
  cacheExpiresAt = Date.now() + CACHE_TTL_MS;
  return doc;
};

const getPublicSettings = async () => {
  const doc = await getOrCreateSettingsDoc();
  return formatPublicSettings(doc);
};

const getAdminSettings = async () => {
  const doc = await getOrCreateSettingsDoc();
  return formatAdminSettings(doc);
};

const updateStoreSettings = async (payload, adminUserId) => {
  const updateFields = {};

  if (payload.defaultLanguage !== undefined) {
    updateFields.defaultLanguage = payload.defaultLanguage;
  }
  if (payload.defaultTheme !== undefined) {
    updateFields.defaultTheme = payload.defaultTheme;
  }
  if (payload.notifications) {
    if (payload.notifications.orderActivity !== undefined) {
      updateFields['notifications.orderActivity'] =
        payload.notifications.orderActivity;
    }
    if (payload.notifications.cartAndStock !== undefined) {
      updateFields['notifications.cartAndStock'] =
        payload.notifications.cartAndStock;
    }
    if (payload.notifications.accountFeedback !== undefined) {
      updateFields['notifications.accountFeedback'] =
        payload.notifications.accountFeedback;
    }
    if (payload.notifications.adminActions !== undefined) {
      updateFields['notifications.adminActions'] =
        payload.notifications.adminActions;
    }
  }
  if (adminUserId) {
    updateFields.updatedBy = adminUserId;
  }

  const updated = await StoreSettings.findOneAndUpdate(
    { singletonKey: 'global' },
    {
      $set: updateFields,
      $setOnInsert: { singletonKey: 'global' },
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  invalidateSettingsCache();
  return formatAdminSettings(updated);
};

const uploadBufferToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'fitwear/branding',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        return resolve(result);
      }
    );
    stream.end(buffer);
  });

const safeDestroyCloudinaryAsset = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.error(
      `Failed to clean up old Cloudinary logo (${publicId}): ${err.message}`
    );
  }
};

const uploadStoreLogo = async (file, adminUserId) => {
  if (!file || !file.buffer) {
    throw createAppError('Logo image file is required under the "logo" field.', 400);
  }

  ensureCloudinaryConfigured();

  const existingDoc = await getOrCreateSettingsDoc();
  const previousPublicId = existingDoc?.logo?.publicId || null;

  let uploaded;
  try {
    uploaded = await uploadBufferToCloudinary(file.buffer);
  } catch (err) {
    console.error(`Cloudinary logo upload error: ${err.message}`);
    throw createAppError(
      'Unable to upload logo to Cloudinary right now. Please try again.',
      502
    );
  }

  const width = uploaded?.width ?? null;
  const height = uploaded?.height ?? null;

  if (
    typeof width === 'number' &&
    typeof height === 'number' &&
    (width < LOGO_MIN_DIMENSION_PX ||
      height < LOGO_MIN_DIMENSION_PX ||
      width > LOGO_MAX_DIMENSION_PX ||
      height > LOGO_MAX_DIMENSION_PX)
  ) {
    await safeDestroyCloudinaryAsset(uploaded.public_id);
    throw createAppError(
      `Logo dimensions must be between ${LOGO_MIN_DIMENSION_PX}px and ${LOGO_MAX_DIMENSION_PX}px.`,
      400
    );
  }

  const updated = await StoreSettings.findOneAndUpdate(
    { singletonKey: 'global' },
    {
      $set: {
        logo: {
          url: uploaded.secure_url,
          publicId: uploaded.public_id,
          width,
          height,
          updatedAt: new Date(),
        },
        ...(adminUserId ? { updatedBy: adminUserId } : {}),
      },
      $setOnInsert: { singletonKey: 'global' },
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  invalidateSettingsCache();

  // Clean up previous Cloudinary asset only after MongoDB save succeeds
  if (previousPublicId && previousPublicId !== uploaded.public_id) {
    await safeDestroyCloudinaryAsset(previousPublicId);
  }

  return formatAdminSettings(updated);
};

const restoreDefaultLogo = async (adminUserId) => {
  const existingDoc = await getOrCreateSettingsDoc();
  const previousPublicId = existingDoc?.logo?.publicId || null;

  const updated = await StoreSettings.findOneAndUpdate(
    { singletonKey: 'global' },
    {
      $set: {
        logo: {
          url: null,
          publicId: null,
          width: null,
          height: null,
          updatedAt: new Date(),
        },
        ...(adminUserId ? { updatedBy: adminUserId } : {}),
      },
      $setOnInsert: { singletonKey: 'global' },
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  invalidateSettingsCache();

  if (previousPublicId) {
    await safeDestroyCloudinaryAsset(previousPublicId);
  }

  return formatAdminSettings(updated);
};

module.exports = {
  getPublicSettings,
  getAdminSettings,
  updateStoreSettings,
  uploadStoreLogo,
  restoreDefaultLogo,
  invalidateSettingsCache,
  formatPublicSettings,
  formatAdminSettings,
  LOGO_MIN_DIMENSION_PX,
  LOGO_MAX_DIMENSION_PX,
};
