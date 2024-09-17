const authRoutes = require('./auth');
const protectedRoutes = require('./protected');

/**
 * Configure all application routes
 * @param {Express} app - Express application instance
 */
function configureRoutes(app) {
    // Health check endpoint
    app.get('/health', (req, res) => {
        res.json({
            success: true,
            message: 'Server is running',
            timestamp: new Date().toISOString()
        });
    });
    
    // API routes
    app.use('/api/auth', authRoutes);
    app.use('/api/protected', protectedRoutes);
    
    // 404 handler for undefined routes
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            message: `Route ${req.originalUrl} not found`
        });
    });
}

module.exports = {
    configureRoutes,
    authRoutes,
    protectedRoutes
};