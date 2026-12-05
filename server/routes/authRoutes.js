const express = require('express');
const { registerUser, getCurrentUser } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', authMiddleware, registerUser);
router.get('/me', authMiddleware, getCurrentUser);

module.exports = router;
