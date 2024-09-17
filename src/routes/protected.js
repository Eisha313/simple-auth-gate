const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const User = require('../models/User');
const { AppError } = require('../utils/errors');

// All routes in this file require authentication
router.use(authenticateToken);

/**
 * GET /api/protected/profile
 * Get current user's profile
 */
router.get('/profile', async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        
        if (!user) {
            throw new AppError('User not found', 404);
        }
        
        res.json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    createdAt: user.createdAt,
                    updatedAt: user.updatedAt
                }
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * PUT /api/protected/profile
 * Update current user's profile
 */
router.put('/profile', async (req, res, next) => {
    try {
        const { email } = req.body;
        const userId = req.user.userId;
        
        // Check if email is being changed and if it's already taken
        if (email) {
            const existingUser = await User.findOne({ 
                email: email.toLowerCase(),
                _id: { $ne: userId }
            });
            
            if (existingUser) {
                throw new AppError('Email already in use', 409);
            }
        }
        
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { 
                ...(email && { email: email.toLowerCase() }),
                updatedAt: new Date()
            },
            { new: true, runValidators: true }
        ).select('-password');
        
        if (!updatedUser) {
            throw new AppError('User not found', 404);
        }
        
        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                user: {
                    id: updatedUser._id,
                    email: updatedUser.email,
                    createdAt: updatedUser.createdAt,
                    updatedAt: updatedUser.updatedAt
                }
            }
        });
    } catch (error) {
        next(error);
    }
});

/**
 * DELETE /api/protected/account
 * Delete current user's account
 */
router.delete('/account', async (req, res, next) => {
    try {
        const userId = req.user.userId;
        
        const deletedUser = await User.findByIdAndDelete(userId);
        
        if (!deletedUser) {
            throw new AppError('User not found', 404);
        }
        
        res.json({
            success: true,
            message: 'Account deleted successfully'
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /api/protected/dashboard
 * Example protected dashboard endpoint
 */
router.get('/dashboard', async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId).select('-password');
        
        if (!user) {
            throw new AppError('User not found', 404);
        }
        
        // Calculate account age in days
        const accountAgeDays = Math.floor(
            (new Date() - new Date(user.createdAt)) / (1000 * 60 * 60 * 24)
        );
        
        res.json({
            success: true,
            data: {
                welcome: `Welcome back!`,
                accountAge: `${accountAgeDays} days`,
                lastUpdated: user.updatedAt
            }
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;