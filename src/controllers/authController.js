const authService = require('../services/authService');
const { validateRegistration } = require('../utils/validation');
const { ValidationError, ConflictError } = require('../utils/errors');

/**
 * Handle user registration
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 */
async function register(req, res, next) {
  try {
    const { email, password, name } = req.body;

    // Validate input
    const validationErrors = validateRegistration({ email, password, name });
    if (validationErrors.length > 0) {
      throw new ValidationError('Invalid registration data', validationErrors);
    }

    // Register user
    const result = await authService.registerUser({ email, password, name });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: result.user,
        token: result.token
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Handle user login
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    const result = await authService.loginUser({ email, password });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: result.user,
        token: result.token
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get current user profile
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 */
async function getProfile(req, res, next) {
  try {
    const userId = req.user.id;
    const user = await authService.getUserById(userId);

    res.status(200).json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Refresh authentication token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware
 */
async function refreshToken(req, res, next) {
  try {
    const userId = req.user.id;
    const token = await authService.refreshUserToken(userId);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        token
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getProfile,
  refreshToken
};
