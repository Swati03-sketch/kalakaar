const { auth } = require('../config/firebase');

async function authMiddleware(req, res, next) {
  const authorization = req.get('Authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({ success: false, message: 'A Bearer token is required' });
  }

  try {
    req.user = await auth.verifyIdToken(match[1]);
    return next();
  } catch (_error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token' });
  }
}

module.exports = authMiddleware;
