/**
 * Authentication service - handles business logic
 */

const { User } = require('../models');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken, generateRefreshToken } = require('../config/jwt');
const { validateRegistration, validateLogin } = require('../utils/validation');
const { ValidationError, AuthenticationError, ConflictError } = require('../utils/errors');

/**
 * Register a new user
 * @param {object} userData - User registration data
 * @returns {Promise<object>} - Created user and tokens
 */
async function registerUser(userData) {
  // Validate input
  const validation = validateRegistration(userData);
  if (!validation.isValid) {
    const errorMessage = Object.entries(validation.errors)
      .map(([field, err]) => {
        if (Array.isArray(err)) {
          return `${field}: ${err.join(', ')}`;
        }
        return `${field}: ${err}`;
      })
      .join('; ');
    throw new ValidationError(errorMessage);
  }
  
  const { email, password, name } = userData;
  
  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new ConflictError('An account with this email already exists');
  }
  
  // Hash password
  const hashedPassword = await hashPassword(password);
  
  // Create user
  const user = await User.create({
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    name: name ? name.trim() : null
  });
  
  // Generate tokens
  const accessToken = generateToken({ userId: user.id, email: user.email });
  const refreshToken = generateRefreshToken({ userId: user.id });
  
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt
    },
    accessToken,
    refreshToken
  };
}

/**
 * Authenticate user login
 * @param {object} credentials - Login credentials
 * @returns {Promise<object>} - User and tokens
 */
async function loginUser(credentials) {
  // Validate input
  const validation = validateLogin(credentials);
  if (!validation.isValid) {
    const errorMessage = Object.entries(validation.errors)
      .map(([field, err]) => `${field}: ${err}`)
      .join('; ');
    throw new ValidationError(errorMessage);
  }
  
  const { email, password } = credentials;
  
  // Find user
  const user = await User.findByEmail(email.toLowerCase().trim());
  if (!user) {
    throw new AuthenticationError('Invalid email or password');
  }
  
  // Verify password
  const isValidPassword = await comparePassword(password, user.password);
  if (!isValidPassword) {
    throw new AuthenticationError('Invalid email or password');
  }
  
  // Update last login
  await User.updateLastLogin(user.id);
  
  // Generate tokens
  const accessToken = generateToken({ userId: user.id, email: user.email });
  const refreshToken = generateRefreshToken({ userId: user.id });
  
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt
    },
    accessToken,
    refreshToken
  };
}

/**
 * Get user profile by ID
 * @param {string} userId - User ID
 * @returns {Promise<object>} - User profile
 */
async function getUserProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AuthenticationError('User not found');
  }
  
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt
  };
}

module.exports = {
  registerUser,
  loginUser,
  getUserProfile
};
