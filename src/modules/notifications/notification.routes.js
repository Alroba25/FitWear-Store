const express = require('express');
const notificationController = require('./notification.controller');
const {
  notificationIdParamSchema,
  listNotificationsQuerySchema,
  validateParams,
  validateQuery,
} = require('./notification.validation');
const authenticate = require('../../middlewares/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.get(
  '/',
  validateQuery(listNotificationsQuerySchema),
  notificationController.getNotifications
);

router.get('/unread-count', notificationController.getUnreadCount);

router.patch('/read-all', notificationController.markAllAsRead);

router.patch(
  '/:id/read',
  validateParams(notificationIdParamSchema),
  notificationController.markAsRead
);

router.delete(
  '/:id',
  validateParams(notificationIdParamSchema),
  notificationController.deleteOne
);

router.delete('/', notificationController.clearAll);

module.exports = router;
