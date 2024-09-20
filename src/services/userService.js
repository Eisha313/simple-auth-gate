const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/password');
const { ValidationError, NotFoundError, AuthenticationError } = require('../utils/errors');

class UserService {
  async getUserById(userId) {
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    return user;
  }

  async getUserByEmail(email) {
    const user = await User.findOne({ email }).select('-password');
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    return user;
  }

  async updateProfile(userId, updateData) {
    const allowedUpdates = ['email'];
    const updates = {};
    
    for (const key of allowedUpdates) {
      if (updateData[key] !== undefined) {
        updates[key] = updateData[key];
      }
    }
    
    if (Object.keys(updates).length === 0) {
      throw new ValidationError('No valid fields to update');
    }
    
    if (updates.email) {
      const existingUser = await User.findOne({ 
        email: updates.email,
        _id: { $ne: userId }
      });
      
      if (existingUser) {
        throw new ValidationError('Email already in use');
      }
    }
    
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    return user;
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId);
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    const isValidPassword = await comparePassword(currentPassword, user.password);
    
    if (!isValidPassword) {
      throw new AuthenticationError('Current password is incorrect');
    }
    
    if (currentPassword === newPassword) {
      throw new ValidationError('New password must be different from current password');
    }
    
    if (newPassword.length < 8) {
      throw new ValidationError('New password must be at least 8 characters long');
    }
    
    const hashedPassword = await hashPassword(newPassword);
    
    await User.findByIdAndUpdate(userId, {
      $set: { password: hashedPassword }
    });
    
    return { message: 'Password changed successfully' };
  }

  async deleteAccount(userId, password) {
    const user = await User.findById(userId);
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    const isValidPassword = await comparePassword(password, user.password);
    
    if (!isValidPassword) {
      throw new AuthenticationError('Password is incorrect');
    }
    
    await User.findByIdAndDelete(userId);
    
    return { message: 'Account deleted successfully' };
  }
}

module.exports = new UserService();
