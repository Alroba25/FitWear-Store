const express = require('express');
const compression = require('compression');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { getCorsOptions } = require('./config/cors');
const authRoutes = require('./modules/auth/auth.routes');
const categoryRoutes = require('./modules/categories/category.routes');
const productRoutes = require('./modules/products/product.routes');
const cartRoutes = require('./modules/cart/cart.routes');
const shippingRoutes = require('./modules/shipping/shipping.routes');
const orderRoutes = require('./modules/orders/order.routes');
const settingsRoutes = require('./modules/settings/settings.routes');
const wishlistRoutes = require('./modules/wishlist/wishlist.routes');
const notificationRoutes = require('./modules/notifications/notification.routes');

const app = express();

// Trust Render / reverse proxy TLS termination headers
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// HTTP response compression (gzip/deflate for JSON payloads >= 1 KB)
app.use(compression({ threshold: 1024 }));

// CORS configuration (supports credentials without wildcards and handles OPTIONS preflight)
app.use(cors(getCorsOptions()));

// Cache-Control policy: short public caching for read-only storefront endpoints, no-store for private routes
const PUBLIC_CACHEABLE_PREFIXES = ['/categories', '/products', '/shipping', '/settings/public'];
app.use((req, res, next) => {
  if (
    req.method === 'GET' &&
    req.query.includeInactive !== 'true' &&
    PUBLIC_CACHEABLE_PREFIXES.some(
      (prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`)
    )
  ) {
    res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
  } else {
    res.set('Cache-Control', 'private, no-store');
  }
  return next();
});

// Body parsers and cookie parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FitWear API is running!',
  });
});

// Routes
app.use('/', authRoutes);
app.use('/categories', categoryRoutes);
app.use('/products', productRoutes);
app.use('/cart', cartRoutes);
app.use('/shipping', shippingRoutes);
app.use('/orders', orderRoutes);
app.use('/settings', settingsRoutes);
app.use('/wishlist', wishlistRoutes);
app.use('/notifications', notificationRoutes);

// Global error handler (prevents malformed JSON or unexpected errors from leaking stack traces)
app.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
    });
  }

  console.error(`Unhandled application error: ${err ? err.message : 'Unknown error'}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
});

module.exports = app;
