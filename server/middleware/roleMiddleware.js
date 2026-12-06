const { db } = require('../config/firebase');

function roleMiddleware(...allowedRoles) {
  const options = typeof allowedRoles[allowedRoles.length - 1] === 'object'
    ? allowedRoles.pop()
    : {};

  return async function requireRole(req, res, next) {
    try {
      const userRef = db.collection('users').doc(req.user.uid);
      const userSnapshot = await userRef.get();

      if (!userSnapshot.exists) {
        return res.status(403).json({ success: false, message: 'User profile is not registered' });
      }

      const profile = userSnapshot.data();
      req.user.profile = profile;

      if (!allowedRoles.includes(profile.role)) {
        return res.status(403).json({ success: false, message: 'You do not have permission to access this resource' });
      }

      const isActive = profile.status === 'active';
      const isAllowedPendingSeller = options.allowPendingSeller === true
        && profile.role === 'seller'
        && profile.status === 'pending';
      if (profile.isDeleted || (!isActive && !isAllowedPendingSeller)) {
        const message = profile.role === 'seller' && profile.status === 'pending'
          ? 'Seller account is pending approval'
          : `User account is ${profile.status || 'inactive'}`;
        return res.status(403).json({ success: false, message });
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = roleMiddleware;
