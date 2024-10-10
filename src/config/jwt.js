const jwt = require('jsonwebtoken');
const { env } = require('./env');

const JWT_SECRET = env.JWT_SECRET;
const JWT_EXPIRES_IN = env.JWT_EXPIRES_IN || '24h';
const JWT_REFRESH_EXPIRES_IN = env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Generate a JWT token for a user
 * @param {Object} payload - User data to encode
 * @returns {string} JWT token
 */
const generateToken = (payload) => {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid payload for token generation');
  }

  if (!payload.id) {
    throw new Error('User ID is required for token generation');
  }

  return jwt.sign(
    {
      id: payload.id,
      email: payload.email,
      iat: Math.floor(Date.now() / 1000)
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

/**
 * Generate a refresh token for a user
 * @param {Object} payload - User data to encode
 * @returns {string} Refresh token
 */
const generateRefreshToken = (payload) => {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Invalid payload for refresh token generation');
  }

  if (!payload.id) {
    throw new Error('User ID is required for refresh token generation');
  }

  return jwt.sign(
    {
      id: payload.id,
      type: 'refresh',
      iat: Math.floor(Date.now() / 1000)
    },
    JWT_SECRET,
    { expiresIn: JWT_REFRESH_EXPIRES_IN }
  );
};

/**
 * Verify a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 */
const verifyToken = (token) => {
  if (!token || typeof token !== 'string') {
    throw new Error('Token must be a non-empty string');
  }

  // Remove Bearer prefix if present
  const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;

  if (!cleanToken || cleanToken.trim() === '') {
    throw new Error('Token cannot be empty');
  }

  try {
    const decoded = jwt.verify(cleanToken, JWT_SECRET);
    
    // Additional validation for token structure
    if (!decoded.id) {
      throw new Error('Invalid token structure: missing user ID');
    }

    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const expiredError = new Error('Token has expired');
      expiredError.name = 'TokenExpiredError';
      expiredError.expiredAt = error.expiredAt;
      throw expiredError;
    }
    if (error.name === 'JsonWebTokenError') {
      const invalidError = new Error('Invalid token');
      invalidError.name = 'JsonWebTokenError';
      throw invalidError;
    }
    throw error;
  }
};

/**
 * Decode a token without verification (for debugging)
 * @param {string} token - JWT token to decode
 * @returns {Object|null} Decoded token or null
 */
const decodeToken = (token) => {
  if (!token || typeof token !== 'string') {
    return null;
  }

  const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
  
  try {
    return jwt.decode(cleanToken);
  } catch (error) {
    return null;
  }
};

/**
 * Check if a token is expired without throwing
 * @param {string} token - JWT token to check
 * @returns {boolean} True if expired or invalid
 */
const isTokenExpired = (token) => {
  const decoded = decodeToken(token);
  
  if (!decoded || !decoded.exp) {
    return true;
  }

  // Add 1 second buffer to handle edge cases
  const currentTime = Math.floor(Date.now() / 1000);
  return decoded.exp <= currentTime;
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  decodeToken,
  isTokenExpired,
  JWT_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN
};
