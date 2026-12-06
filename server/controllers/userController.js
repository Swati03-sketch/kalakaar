const userService = require('../services/userService');
const { serializeUser } = require('../utils/userSerializer');

async function getCurrentUser(req, res, next) {
  try {
    const user = await userService.getUser(req.user.uid);
    if (!user) return res.status(404).json({ success: false, message: 'User profile not found' });
    if (user.isDeleted || user.status === 'disabled' || user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'This account is disabled or suspended' });
    }
    return res.status(200).json({ success: true, message: 'User profile retrieved successfully', data: user });
  } catch (error) {
    return next(error);
  }
}

async function updateCurrentUser(req, res, next) {
  try {
    const current = await userService.getUser(req.user.uid);
    if (!current) return res.status(404).json({ success: false, message: 'User profile not found' });
    if (current.isDeleted || current.status === 'disabled' || current.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Disabled accounts cannot update their profile' });
    }
    const user = await userService.updateUser(req.user.uid, req.validatedBody);
    return res.status(200).json({ success: true, message: 'User profile updated successfully', data: user });
  } catch (error) {
    return next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const role = req.query.role;
    const status = req.query.status;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
    const includeDeleted = req.query.includeDeleted === 'true';

    if (role && !['customer', 'seller', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'role must be customer, seller, or admin' });
    }
    if (status && !['active', 'pending', 'rejected', 'disabled', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status filter' });
    }

    const result = await userService.listUsers({ role, status, search, page, pageSize, includeDeleted });
    return res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: result.users,
      pagination: {
        page,
        limit: pageSize,
        total: result.total,
        pages: Math.ceil(result.total / pageSize)
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function getUserById(req, res, next) {
  try {
    const user = await userService.getUser(req.params.uid);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, message: 'User retrieved successfully', data: serializeUser(user) });
  } catch (error) {
    return next(error);
  }
}

async function updateUserById(req, res, next) {
  try {
    if (req.params.uid === req.user.uid && req.validatedBody.status && req.validatedBody.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Admins cannot disable or suspend their own account' });
    }
    const user = await userService.updateUser(req.params.uid, req.validatedBody);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, message: 'User updated successfully', data: user });
  } catch (error) {
    return next(error);
  }
}

async function updateUserStatus(req, res, next) {
  try {
    if (req.params.uid === req.user.uid && req.validatedBody.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Admins cannot disable or suspend their own account' });
    }
    const user = await userService.setUserStatus(req.params.uid, req.validatedBody.status);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, message: 'User status updated successfully', data: user });
  } catch (error) {
    return next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    if (req.params.uid === req.user.uid) {
      return res.status(400).json({ success: false, message: 'Admins cannot deactivate their own account' });
    }
    const user = await userService.deactivateUser(req.params.uid);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.status(200).json({ success: true, message: 'User account deactivated; transaction history was preserved', data: user });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getCurrentUser,
  updateCurrentUser,
  listUsers,
  getUserById,
  updateUserById,
  updateUserStatus,
  deleteUser
};
