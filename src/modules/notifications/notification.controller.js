const notificationService = require('./notification.service');

const handleControllerError = (res, error) => {
  if (error.isOperational) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  console.error(`Notification controller error: ${error.message}`);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};

const getNotifications = async (req, res) => {
  try {
    const result = await notificationService.getUserNotifications(
      req.user._id,
      req.validatedQuery
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const getUnreadCount = async (req, res) => {
  try {
    const unreadCount = await notificationService.getUnreadCount(req.user._id);

    return res.status(200).json({
      success: true,
      data: { unreadCount },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const result = await notificationService.markNotificationAsRead(
      req.user._id,
      id
    );

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: result,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const result = await notificationService.markAllNotificationsAsRead(
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      data: result,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const deleteOne = async (req, res) => {
  try {
    const { id } = req.validatedParams;
    const result = await notificationService.deleteNotification(
      req.user._id,
      id
    );

    return res.status(200).json({
      success: true,
      message: 'Notification deleted successfully',
      data: result,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

const clearAll = async (req, res) => {
  try {
    const result = await notificationService.clearUserNotifications(
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: 'Notifications cleared successfully',
      data: result,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteOne,
  clearAll,
};
