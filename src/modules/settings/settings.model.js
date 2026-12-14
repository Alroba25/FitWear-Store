const mongoose = require('mongoose');

const SUPPORTED_LANGUAGES = ['en', 'ar'];
const SUPPORTED_THEMES = ['light', 'dark', 'system'];

const logoSchema = new mongoose.Schema(
  {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    updatedAt: { type: Date, default: null },
  },
  { _id: false }
);

const notificationPreferencesSchema = new mongoose.Schema(
  {
    orderActivity: { type: Boolean, default: true },
    cartAndStock: { type: Boolean, default: true },
    accountFeedback: { type: Boolean, default: true },
    adminActions: { type: Boolean, default: true },
  },
  { _id: false }
);

const storeSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'global',
      unique: true,
      immutable: true,
    },
    logo: {
      type: logoSchema,
      default: () => ({
        url: null,
        publicId: null,
        width: null,
        height: null,
        updatedAt: null,
      }),
    },
    defaultLanguage: {
      type: String,
      enum: SUPPORTED_LANGUAGES,
      default: 'en',
    },
    defaultTheme: {
      type: String,
      enum: SUPPORTED_THEMES,
      default: 'light',
    },
    notifications: {
      type: notificationPreferencesSchema,
      default: () => ({
        orderActivity: true,
        cartAndStock: true,
        accountFeedback: true,
        adminActions: true,
      }),
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const StoreSettings =
  mongoose.models.StoreSettings ||
  mongoose.model('StoreSettings', storeSettingsSchema);

module.exports = StoreSettings;
module.exports.SUPPORTED_LANGUAGES = SUPPORTED_LANGUAGES;
module.exports.SUPPORTED_THEMES = SUPPORTED_THEMES;
