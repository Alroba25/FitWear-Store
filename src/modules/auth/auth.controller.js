const authService = require('./auth.service');

const AUTH_COOKIE_NAME = 'token';
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const getBaseCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
  };
};

const handleControllerError = (res, error) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`Auth controller error: ${error.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

const register = async (req, res) => {
  try {
    const user = await authService.registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: { user },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const login = async (req, res) => {
  try {
    const { user, token } = await authService.loginUser(req.body);

    res.cookie(AUTH_COOKIE_NAME, token, {
      ...getBaseCookieOptions(),
      maxAge: COOKIE_MAX_AGE_MS,
    });

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: { user },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const logout = (req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getBaseCookieOptions());

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

const getCurrentUser = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: authService.sanitizeUser(req.user),
    },
  });
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
};
