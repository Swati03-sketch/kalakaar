const notificationService = require('../services/notificationService');

async function getNotifications(req, res, next) {
  try {
    const result = await notificationService.listNotifications(req.user.uid, req.notificationFilters);
    const { page, limit } = req.notificationFilters;
    return res.status(200).json({
      success: true,
      message: result.total ? 'Notifications retrieved successfully' : 'No notifications found',
      data: result.notifications,
      unreadCount: result.unreadCount,
      pagination: { total: result.total, page, pageSize: limit, totalPages: Math.ceil(result.total / limit) }
    });
  } catch (error) { return next(error); }
}

async function markAsRead(req, res, next) {
  try {
    const result = await notificationService.markNotificationRead(req.user.uid, req.params.notificationId);
    if (result.error === 'NOTIFICATION_NOT_FOUND') return res.status(404).json({ success: false, message: 'Notification not found' });
    if (result.error === 'NOTIFICATION_FORBIDDEN') return res.status(403).json({ success: false, message: 'You cannot update this notification' });
    return res.status(200).json({ success: true, message: 'Notification marked as read', data: result.notification });
  } catch (error) { return next(error); }
}

module.exports = { getNotifications, markAsRead };
