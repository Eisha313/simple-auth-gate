const bcryptConfig = {
    saltRounds: 12
};

const passwordRequirements = {
    minLength: 8,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false
};

const rateLimitConfig = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxAttempts: 5, // limit each IP to 5 login attempts per windowMs
    message: 'Too many login attempts, please try again later'
};

module.exports = {
    bcryptConfig,
    passwordRequirements,
    rateLimitConfig
};