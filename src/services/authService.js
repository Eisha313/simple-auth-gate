const User = require('../models/User');
const { generateToken } = require('../config/jwt');
const { hashPassword, comparePassword } = require('../utils/password');
const { validateRegistrationInput, validateLoginInput, sanitizeUser } = require('../utils/validation');
const { AuthenticationError, ConflictError, NotFoundError } = require('../utils/errors');

class AuthService {
  async register(userData) {
    // Validate input - throws ValidationError if invalid
    const { email, password } = validateRegistrationInput(userData);

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = new User({
      email,
      password: hashedPassword
    });

    await user.save();

    // Generate token
    const token = generateToken({ userId: user._id, email: user.email });

    return {
      user: sanitizeUser(user),
      token
    };
  }

  async login(credentials) {
    // Validate input - throws ValidationError if invalid
    const { email, password } = validateLoginInput(credentials);

    // Find user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      // Use generic message to prevent email enumeration
      throw new AuthenticationError('Invalid email or password');
    }

    // Check if account is active
    if (user.isActive === false) {
      throw new AuthenticationError('Account has been deactivated');
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken({ userId: user._id, email: user.email });

    return {
      user: sanitizeUser(user),
      token
    };
  }

  async getProfile(userId) {
    if (!userId) {
      throw new AuthenticationError('User ID is required');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return sanitizeUser(user);
  }

  async refreshToken(userId) {
    if (!userId) {
      throw new AuthenticationError('User ID is required');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.isActive === false) {
      throw new AuthenticationError('Account has been deactivated');
    }

    const token = generateToken({ userId: user._id, email: user.email });

    return { token };
  }
}

module.exports = new AuthService();
