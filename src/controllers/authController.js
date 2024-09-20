const { authService } = require('../services');
const { validateRegistrationInput, validateLoginInput } = require('../utils/validation');
const { ValidationError, AuthenticationError } = require('../utils/errors');
const { sendSuccess, sendError } = require('../utils/responseHelper');
const { asyncHandler } = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const validation = validateRegistrationInput(req.body);
  
  if (!validation.isValid) {
    throw new ValidationError(validation.errors.join(', '));
  }
  
  const { email } = validation.sanitized;
  const { password, name } = req.body;
  
  const result = await authService.register({
    email,
    password,
    name: validation.sanitized.name || name
  });
  
  return sendSuccess(res, {
    message: 'Registration successful',
    user: result.user,
    token: result.token
  }, 201);
});

const login = asyncHandler(async (req, res) => {
  const validation = validateLoginInput(req.body);
  
  if (!validation.isValid) {
    throw new ValidationError(validation.errors.join(', '));
  }
  
  const { email } = validation.sanitized;
  const { password } = req.body;
  
  const result = await authService.login(email, password);
  
  if (!result) {
    throw new AuthenticationError('Invalid email or password');
  }
  
  return sendSuccess(res, {
    message: 'Login successful',
    user: result.user,
    token: result.token
  });
});

const getProfile = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    throw new AuthenticationError('User not authenticated');
  }
  
  const user = await authService.getProfile(req.user.id);
  
  if (!user) {
    throw new AuthenticationError('User not found');
  }
  
  return sendSuccess(res, {
    user
  });
});

const refreshToken = asyncHandler(async (req, res) => {
  if (!req.user || !req.user.id) {
    throw new AuthenticationError('User not authenticated');
  }
  
  const result = await authService.refreshToken(req.user.id);
  
  if (!result) {
    throw new AuthenticationError('Unable to refresh token');
  }
  
  return sendSuccess(res, {
    message: 'Token refreshed successfully',
    token: result.token
  });
});

module.exports = {
  register,
  login,
  getProfile,
  refreshToken
};
