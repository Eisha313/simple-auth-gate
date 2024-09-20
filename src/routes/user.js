const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimit');

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/user/profile
 * @desc    Get current user's profile
 * @access  Private
 */
router.get('/profile', userController.getProfile);

/**
 * @route   PUT /api/user/profile
 * @desc    Update current user's profile
 * @access  Private
 */
router.put('/profile', userController.updateProfile);

/**
 * @route   POST /api/user/change-password
 * @desc    Change current user's password
 * @access  Private
 */
router.post('/change-password', authLimiter, userController.changePassword);

/**
 * @route   DELETE /api/user/account
 * @desc    Delete current user's account
 * @access  Private
 */
router.delete('/account', authLimiter, userController.deleteAccount);

module.exports = router;
