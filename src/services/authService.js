const { User } = require('../models');
const { hashPassword, comparePassword } = require('../utils/password');
const { generateToken } = require('../config/jwt');
const { AuthenticationError, ConflictError } = require('../utils/errors');

async function register({ email, password, name }) {
  if (!email || !password) {
    throw new AuthenticationError('Email and password are required');
  }
  
  const existingUser = await User.findOne({ where: { email: email.toLowerCase() } });
  
  if (existingUser) {
    throw new ConflictError('User with this email already exists');
  }
  
  const hashedPassword = await hashPassword(password);
  
  const user = await User.create({
    email: email.toLowerCase(),
    password: hashedPassword,
    name: name || null
  });
  
  const token = generateToken({
    id: user.id,
    email: user.email
  });
  
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt
    },
    token
  };
}

async function login(email, password) {
  if (!email || !password) {
    return null;
  }
  
  const user = await User.findOne({ where: { email: email.toLowerCase() } });
  
  if (!user) {
    // Perform a dummy comparison to prevent timing attacks
    await comparePassword(password, '$2b$10$dummyhashtopreventtimingattacks');
    return null;
  }
  
  const isValidPassword = await comparePassword(password, user.password);
  
  if (!isValidPassword) {
    return null;
  }
  
  // Update last login timestamp if the column exists
  if (user.lastLoginAt !== undefined) {
    await user.update({ lastLoginAt: new Date() });
  }
  
  const token = generateToken({
    id: user.id,
    email: user.email
  });
  
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt
    },
    token
  };
}

async function getProfile(userId) {
  if (!userId) {
    return null;
  }
  
  const user = await User.findByPk(userId, {
    attributes: ['id', 'email', 'name', 'createdAt', 'updatedAt']
  });
  
  return user ? user.toJSON() : null;
}

async function refreshToken(userId) {
  if (!userId) {
    return null;
  }
  
  const user = await User.findByPk(userId);
  
  if (!user) {
    return null;
  }
  
  const token = generateToken({
    id: user.id,
    email: user.email
  });
  
  return { token };
}

module.exports = {
  register,
  login,
  getProfile,
  refreshToken
};
