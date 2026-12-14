const normalizeOrigin = (origin) => {
  if (typeof origin !== 'string') {
    return '';
  }
  return origin.trim().replace(/\/+$/, '');
};

const getAllowedOrigins = () => {
  const raw = process.env.CLIENT_URL || '';
  const origins = raw
    .split(',')
    .map(normalizeOrigin)
    .filter((origin) => origin && origin !== '*');

  if (origins.length === 0 && process.env.NODE_ENV !== 'production') {
    origins.push('http://localhost:3000');
  }

  return origins;
};

const createCorsOriginValidator = (explicitOrigin) => {
  const allowedOrigins = explicitOrigin
    ? (Array.isArray(explicitOrigin) ? explicitOrigin : [explicitOrigin])
        .map(normalizeOrigin)
        .filter((origin) => origin && origin !== '*')
    : getAllowedOrigins();

  return (requestOrigin, callback) => {
    // Allow non-browser requests (curl, server-to-server, Postman) with no Origin header
    if (!requestOrigin) {
      return callback(null, true);
    }

    const normalizedRequestOrigin = normalizeOrigin(requestOrigin);
    if (allowedOrigins.includes(normalizedRequestOrigin)) {
      return callback(null, true);
    }

    return callback(null, false);
  };
};

const getCorsOptions = (explicitOrigin) => ({
  origin: createCorsOriginValidator(explicitOrigin),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

module.exports = {
  normalizeOrigin,
  getAllowedOrigins,
  createCorsOriginValidator,
  getCorsOptions,
};
