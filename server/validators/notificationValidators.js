function validateNotificationQuery(req, res, next) {
  let isRead;
  if (req.query.isRead !== undefined) {
    if (req.query.isRead === 'true') isRead = true;
    else if (req.query.isRead === 'false') isRead = false;
    else return res.status(400).json({ success: false, message: 'isRead must be true or false' });
  }
  const type = req.query.type;
  if (type !== undefined && (typeof type !== 'string' || !type.trim() || type.length > 80)) {
    return res.status(400).json({ success: false, message: 'type must be a non-empty string of at most 80 characters' });
  }
  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);
  if (!Number.isInteger(page) || page < 1 || page > 100000) return res.status(400).json({ success: false, message: 'page must be an integer between 1 and 100000' });
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) return res.status(400).json({ success: false, message: 'limit must be an integer between 1 and 100' });
  req.notificationFilters = { isRead, type: type?.trim(), page, limit };
  return next();
}

function validateNotificationId(req, res, next) {
  const id = req.params.notificationId;
  if (!id || id.length > 128 || id.includes('/')) return res.status(400).json({ success: false, message: 'notificationId is invalid' });
  return next();
}

module.exports = { validateNotificationQuery, validateNotificationId };
