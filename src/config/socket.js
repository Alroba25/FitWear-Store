const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../modules/users/user.model');
const {
  ADMINS_ROOM,
  getUserRoom,
} = require('../modules/notifications/notification.events');

const AUTH_COOKIE_NAME = 'token';

let ioInstance = null;

/**
 * Parses an HTTP Cookie header string into a key-value map.
 * Never logs raw cookie values or JWT tokens.
 */
function parseCookieHeader(cookieHeader) {
  const cookies = {};
  if (typeof cookieHeader !== 'string' || !cookieHeader.trim()) {
    return cookies;
  }

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex).trim();
    const rawValue = pair.slice(eqIndex + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  }

  return cookies;
}

/**
 * Authenticates a Socket.IO handshake using the exact same JWT HttpOnly cookie
 * and User model verification used by Express HTTP authentication.
 */
async function authenticateSocketHandshake(socket, next) {
  try {
    const cookieHeader = socket.handshake?.headers?.cookie || '';
    const cookies = parseCookieHeader(cookieHeader);
    const token = cookies[AUTH_COOKIE_NAME];

    if (!token) {
      return next(new Error('Authentication required'));
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error('Server authentication configuration error'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err && err.name === 'TokenExpiredError') {
        return next(new Error('Session expired'));
      }
      return next(new Error('Invalid authentication token'));
    }

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return next(new Error('User no longer exists'));
    }

    if (!user.isActive) {
      return next(new Error('Account is deactivated'));
    }

    // Server-controlled identity — never trust client-supplied userId or role
    socket.data.user = {
      id: user._id.toString(),
      role: user.role,
      name: user.name,
    };

    return next();
  } catch {
    return next(new Error('Authentication failed'));
  }
}

function initSocketServer(httpServer, options = {}) {
  const defaultOrigin =
    process.env.NODE_ENV === 'production' ? false : 'http://localhost:3000';
  const corsOrigin = options.corsOrigin ?? process.env.CLIENT_URL ?? defaultOrigin;

  const io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.use(authenticateSocketHandshake);

  io.on('connection', (socket) => {
    const authUser = socket.data.user;
    if (!authUser || !authUser.id) {
      socket.disconnect(true);
      return;
    }

    // Server-controlled room membership
    const personalRoom = getUserRoom(authUser.id);
    socket.join(personalRoom);

    if (authUser.role === 'admin') {
      socket.join(ADMINS_ROOM);
    }

    // Explicitly refuse any client attempt to join arbitrary rooms
    socket.on('join', () => {});
    socket.on('join-room', () => {});
  });

  ioInstance = io;
  return io;
}

function getSocketServer() {
  return ioInstance;
}

function setSocketServerForTesting(mockIo) {
  ioInstance = mockIo;
}

function emitToUser(userId, eventName, payload) {
  if (!ioInstance || !userId) return;
  ioInstance.to(getUserRoom(userId)).emit(eventName, payload);
}

function emitToAdmins(eventName, payload) {
  if (!ioInstance) return;
  ioInstance.to(ADMINS_ROOM).emit(eventName, payload);
}

async function closeSocketServer() {
  if (!ioInstance) return;
  const target = ioInstance;
  ioInstance = null;
  await new Promise((resolve) => {
    target.close(() => resolve());
  });
}

module.exports = {
  AUTH_COOKIE_NAME,
  parseCookieHeader,
  authenticateSocketHandshake,
  initSocketServer,
  getSocketServer,
  setSocketServerForTesting,
  emitToUser,
  emitToAdmins,
  closeSocketServer,
};
