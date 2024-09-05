const env = require('./env');

const jwtConfig = {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN || '24h',
    algorithm: 'HS256',
    issuer: 'simple-auth-gate'
};

const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours in milliseconds
};

module.exports = {
    jwtConfig,
    cookieOptions
};