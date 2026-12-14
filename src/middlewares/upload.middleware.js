const path = require('path');
const multer = require('multer');

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB per image
const MAX_FILES_PER_REQUEST = 5;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const mimeType = (file.mimetype || '').toLowerCase();
  const ext = path.extname(file.originalname || '').toLowerCase();

  if (!ALLOWED_MIME_TYPES.has(mimeType) || !ALLOWED_EXTENSIONS.has(ext)) {
    const error = new Error(
      'Invalid file type. Only JPEG, PNG, and WebP images are allowed.'
    );
    error.code = 'INVALID_FILE_TYPE';
    return cb(error, false);
  }

  return cb(null, true);
};

const uploader = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_PER_REQUEST,
  },
});

const uploadProductImages = (req, res, next) => {
  uploader.array('images', MAX_FILES_PER_REQUEST)(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File too large. Maximum allowed size is 5 MB per image.',
          });
        }

        if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
          return res.status(400).json({
            success: false,
            message: `Too many files or invalid field name. Upload up to ${MAX_FILES_PER_REQUEST} images using the "images" field.`,
          });
        }

        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      if (err.code === 'INVALID_FILE_TYPE') {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      console.error(`Upload middleware error: ${err.message}`);
      return res.status(500).json({
        success: false,
        message: 'Failed to process uploaded files',
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one image file is required under the "images" field.',
      });
    }

    return next();
  });
};

const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_LOGO_MIME_TYPES = new Set([
  'image/png',
  'image/webp',
  'image/jpeg',
  'image/svg+xml',
]);
const ALLOWED_LOGO_EXTENSIONS = new Set([
  '.png',
  '.webp',
  '.jpg',
  '.jpeg',
  '.svg',
]);

const logoUploader = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const mimeType = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();

    if (
      !ALLOWED_LOGO_MIME_TYPES.has(mimeType) ||
      !ALLOWED_LOGO_EXTENSIONS.has(ext)
    ) {
      const error = new Error(
        'Invalid logo file type. Only PNG, WebP, JPEG, and SVG images are allowed.'
      );
      error.code = 'INVALID_FILE_TYPE';
      return cb(error, false);
    }

    return cb(null, true);
  },
  limits: {
    fileSize: MAX_LOGO_SIZE_BYTES,
    files: 1,
  },
});

const uploadStoreLogo = (req, res, next) => {
  logoUploader.single('logo')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'Logo file too large. Maximum allowed size is 2 MB.',
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      if (err.code === 'INVALID_FILE_TYPE') {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      console.error(`Logo upload middleware error: ${err.message}`);
      return res.status(500).json({
        success: false,
        message: 'Failed to process uploaded logo file',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'A logo image file is required under the "logo" field.',
      });
    }

    return next();
  });
};

module.exports = {
  uploadProductImages,
  uploadStoreLogo,
  MAX_FILE_SIZE_BYTES,
  MAX_FILES_PER_REQUEST,
  MAX_LOGO_SIZE_BYTES,
  ALLOWED_MIME_TYPES,
  ALLOWED_EXTENSIONS,
  ALLOWED_LOGO_MIME_TYPES,
  ALLOWED_LOGO_EXTENSIONS,
};
