const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  validateOwnProfileUpdate,
  validateAdminUserUpdate,
  validateAccountStatus
} = require('../validators/userValidators');
const {
  getCurrentUser,
  updateCurrentUser,
  listUsers,
  getUserById,
  updateUserById,
  updateUserStatus,
  deleteUser
} = require('../controllers/userController');

const router = express.Router();
router.use(authMiddleware);

router.get('/me', getCurrentUser);
router.put('/me', validateOwnProfileUpdate, updateCurrentUser);
router.patch('/me', validateOwnProfileUpdate, updateCurrentUser);

router.use(roleMiddleware('admin'));
router.get('/', listUsers);
router.get('/:uid', getUserById);
router.put('/:uid', validateAdminUserUpdate, updateUserById);
router.patch('/:uid/status', validateAccountStatus, updateUserStatus);
router.delete('/:uid', deleteUser);

module.exports = router;
