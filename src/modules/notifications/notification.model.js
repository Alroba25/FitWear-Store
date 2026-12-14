const mongoose = require('mongoose');
const {
  NOTIFICATION_AUDIENCES,
  NOTIFICATION_TYPES,
} = require('./notification.events');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Notification recipient is required'],
    },
    audience: {
      type: String,
      enum: NOTIFICATION_AUDIENCES,
      required: [true, 'Notification audience is required'],
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: [true, 'Notification type is required'],
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
      maxlength: 500,
    },
    titleKey: {
      type: String,
      trim: true,
      default: null,
    },
    messageKey: {
      type: String,
      trim: true,
      default: null,
    },
    variables: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    link: {
      type: String,
      trim: true,
      default: null,
    },
    dedupeKey: {
      type: String,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index(
  { recipient: 1, dedupeKey: 1 },
  {
    name: 'recipient_dedupeKey_partial_unique',
    unique: true,
    partialFilterExpression: {
      dedupeKey: { $exists: true, $type: 'string', $gt: '' },
    },
  }
);

const Notification = mongoose.model('Notification', notificationSchema);

/**
 * Safely migrates any legacy sparse `{ recipient: 1, dedupeKey: 1 }` index
 * (which incorrectly blocks multiple notifications without `dedupeKey` for the
 * same recipient) to the partial unique index, without touching stored documents.
 */
Notification.ensureNotificationIndexes = async () => {
  try {
    const existingIndexes = await Notification.collection.indexes();
    const legacySparse = existingIndexes.find(
      (idx) =>
        idx.key &&
        idx.key.recipient === 1 &&
        idx.key.dedupeKey === 1 &&
        idx.sparse === true &&
        !idx.partialFilterExpression
    );
    if (legacySparse && legacySparse.name) {
      await Notification.collection.dropIndex(legacySparse.name);
    }
  } catch (error) {
    // NamespaceNotFound (code 26) is expected on a fresh database before first insert
    if (error && error.code !== 26) {
      console.error(`Notification index check warning: ${error.message}`);
    }
  }

  await Notification.createIndexes();
};

module.exports = Notification;
