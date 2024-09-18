const authService = require('../services/authService');
const { validateRegistration, validateLogin } = require('../utils/validation');
const { ValidationError, AuthenticationError } = require('../utils/errors');
const { asyncHandler } = require('../utils/asyncHandler');
const { sendSuccess, sendCreated, sendError, HTTP_STATUS } = require('../utils/responseHelper');

/**
 * Register a new user
 * POST /api/auth/register
 */
const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;

  // Validate input
  const validation = validateRegistration({ email, password, name });
  if (!validation.isValid) {
    return sendError(res, 'Validation failed', HTTP_STATUS.BAD_REQUEST, validation.errors);
  }

  // Register user
  const result = await authService.registerUser({ email, password, name });

  return sendCreated(res, {
    user: result.user,
    token: result.token
  }, 'User registered successfully');
});

/**
 * Login user
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate input
  const validation = validateLogin({ email, password });
  if (!validation.isValid) {
    return sendError(res, 'Validation failed', HTTP_STATUS.BAD_REQUEST, validation.errors);
  }

  // Authenticate user
  const result = await authService.loginUser({ email, password });

  return sendSuccess(res, {
    user: result.user,
    token: result.token
  }, 'Login successful');
});

/**
 * Get current user profile
 * GET /api/auth/me
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await authService.getUserById(req.user.id);

  return sendSuccess(res, { user }, 'Profile retrieved successfully');
});

/**
 * Refresh JWT token
 * POST /api/auth/refresh
 */
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;

  if (!token) {
    return sendError(res, 'Refresh token is required', HTTP_STATUS.BAD_REQUEST);
  }

  const result = await authService.refreshToken(token);

  return sendSuccess(res, {
    token: result.token
  }, 'Token refreshed successfully');
});

/**
 * Logout user (client-side token invalidation)
 * POST /api/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  // In a stateless JWT setup, logout is handled client-side
  // This endpoint can be used for audit logging or token blacklisting
  return sendSuccess(res, null, 'Logged out successfully');
});

module.exports = {
  register,
  login,
  getProfile,
  refreshToken,
  logout
};
