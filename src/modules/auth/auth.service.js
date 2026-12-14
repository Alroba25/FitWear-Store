const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../users/user.model');
const {
  runInTransaction,
  enqueueOutboxEvent,
  triggerOutboxDrain,
} = require('../notifications/notificationOutbox.service');

const SALT_ROUNDS = 12;

const createAppError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.isOperational = true;
  return error;
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const generateAuthToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is not defined');
  }

  return jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const registerUser = async ({ name, email, password, phone }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw createAppError('Email is already registered', 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const sanitized = await runInTransaction(async (session) => {
      const [user] = await User.create(
        [
          {
            name,
            email: normalizedEmail,
            password: hashedPassword,
            phone,
            role: 'customer',
          },
        ],
        { session }
      );

      const cleanUser = sanitizeUser(user);

      await enqueueOutboxEvent(
        {
          eventType: 'customer_registered',
          eventKey: `customer_registered:${cleanUser.id}`,
          payload: {
            userId: cleanUser.id.toString(),
            name: cleanUser.name,
          },
        },
        { session }
      );

      return cleanUser;
    });

    triggerOutboxDrain();

    return sanitized;
  } catch (error) {
    if (error.code === 11000) {
      throw createAppError('Email is already registered', 409);
    }
    throw error;
  }
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw createAppError('Invalid email or password', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw createAppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw createAppError('Account is deactivated. Please contact support.', 403);
  }

  const token = generateAuthToken(user);

  return {
    user: sanitizeUser(user),
    token,
  };
};

module.exports = {
  registerUser,
  loginUser,
  sanitizeUser,
};
