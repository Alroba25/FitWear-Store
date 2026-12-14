const assert = require('node:assert/strict');
const { describe, it } = require('node:test');
const StoreSettings = require('../src/modules/settings/settings.model');
const {
  updateSettingsSchema,
} = require('../src/modules/settings/settings.validation');
const {
  formatPublicSettings,
  formatAdminSettings,
  invalidateSettingsCache,
} = require('../src/modules/settings/settings.service');
const {
  MAX_LOGO_SIZE_BYTES,
  ALLOWED_LOGO_MIME_TYPES,
} = require('../src/middlewares/upload.middleware');

describe('Backend Settings Module – Model, Validation & Serialization', () => {
  it('defines singleton StoreSettings schema with safe defaults', () => {
    const doc = new StoreSettings();
    assert.equal(doc.singletonKey, 'global');
    assert.equal(doc.defaultLanguage, 'en');
    assert.equal(doc.defaultTheme, 'light');
    assert.equal(doc.logo.url, null);
    assert.equal(doc.logo.publicId, null);
    assert.equal(doc.notifications.orderActivity, true);
    assert.equal(doc.notifications.cartAndStock, true);
    assert.equal(doc.notifications.accountFeedback, true);
    assert.equal(doc.notifications.adminActions, true);
  });

  it('validates PATCH /settings payloads strictly and rejects invalid/empty inputs', () => {
    assert.equal(updateSettingsSchema.safeParse({}).success, false);
    assert.equal(
      updateSettingsSchema.safeParse({ defaultLanguage: 'fr' }).success,
      false
    );
    assert.equal(
      updateSettingsSchema.safeParse({ defaultTheme: 'neon' }).success,
      false
    );
    assert.equal(
      updateSettingsSchema.safeParse({
        defaultLanguage: 'ar',
        unknownField: true,
      }).success,
      false
    );

    const valid = updateSettingsSchema.safeParse({
      defaultLanguage: 'ar',
      defaultTheme: 'dark',
      notifications: { orderActivity: false, adminActions: true },
    });
    assert.equal(valid.success, true);
  });

  it('excludes sensitive fields (publicId, updatedBy, notifications) from public settings response', () => {
    const mockDoc = {
      singletonKey: 'global',
      logo: {
        url: 'https://res.cloudinary.com/demo/image/upload/logo.png',
        publicId: 'fitwear/branding/logo-123',
        width: 300,
        height: 200,
        updatedAt: new Date('2026-12-14T00:00:00Z'),
      },
      defaultLanguage: 'ar',
      defaultTheme: 'dark',
      notifications: {
        orderActivity: false,
        cartAndStock: true,
        accountFeedback: true,
        adminActions: true,
      },
      updatedBy: '65f1a2b3c4d5e6f7a8b9c0d1',
      updatedAt: new Date('2026-12-14T00:00:00Z'),
    };

    const pub = formatPublicSettings(mockDoc);
    assert.equal(pub.logo.url, mockDoc.logo.url);
    assert.equal('publicId' in pub.logo, false);
    assert.equal('updatedBy' in pub, false);
    assert.equal('notifications' in pub, false);
    assert.equal(pub.defaultLanguage, 'ar');
    assert.equal(pub.defaultTheme, 'dark');

    const admin = formatAdminSettings(mockDoc);
    assert.equal(admin.logo.publicId, 'fitwear/branding/logo-123');
    assert.equal(admin.notifications.orderActivity, false);

    invalidateSettingsCache();
  });

  it('enforces 2 MB logo size cap and safe logo MIME types', () => {
    assert.equal(MAX_LOGO_SIZE_BYTES, 2 * 1024 * 1024);
    assert.equal(ALLOWED_LOGO_MIME_TYPES.has('image/png'), true);
    assert.equal(ALLOWED_LOGO_MIME_TYPES.has('image/webp'), true);
    assert.equal(ALLOWED_LOGO_MIME_TYPES.has('image/svg+xml'), true);
    assert.equal(ALLOWED_LOGO_MIME_TYPES.has('application/javascript'), false);
  });
});
