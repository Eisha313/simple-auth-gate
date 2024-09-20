const userService = require('../services/userService');
const { asyncHandler } = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/responseHelper');
const { validatePassword } = require('../utils/validation');
const { ValidationError } = require('../utils/errors');

const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.user.userId);
  
  sendSuccess(res, {
    user: {
      id: user._id,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  }, 'Profile retrieved successfully');
});

const updateProfile = asyncHandler(async (req, res) => {
  const { email } = req.body;
  
  const user = await userService.updateProfile(req.user.userId, { email });
  
  sendSuccess(res, {
    user: {
      id: user._id,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  }, 'Profile updated successfully');
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    throw new ValidationError('Current password and new password are required');
  }
  
  const passwordValidation = validatePassword(newPassword);
  if (!passwordValidation.isValid) {
    throw new ValidationError(passwordValidation.errors.join(', '));
  }
  
  const result = await userService.changePassword(
    req.user.userId,
    currentPassword,
    newPassword
  );
  
  sendSuccess(res, null, result.message);
});

const deleteAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;
  
  if (!password) {
    throw new ValidationError('Password is required to delete account');
  }
  
  const result = await userService.deleteAccount(req.user.userId, password);
  
  sendSuccess(res, null, result.message);
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount
};
