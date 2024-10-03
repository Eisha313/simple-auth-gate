# Security Documentation

This document outlines the security measures implemented in the Simple Auth Gate application and provides best practices for deployment.

## Table of Contents

- [Authentication Security](#authentication-security)
- [Password Security](#password-security)
- [JWT Token Security](#jwt-token-security)
- [Rate Limiting](#rate-limiting)
- [Input Validation](#input-validation)
- [Environment Security](#environment-security)
- [Deployment Best Practices](#deployment-best-practices)

## Authentication Security

### How Authentication Works

1. **Registration**: Users register with email and password
2. **Login**: Users authenticate and receive a JWT token
3. **Protected Routes**: Token is sent in Authorization header
4. **Verification**: Server validates token on each request

### Token Flow

```
User -> Login Request -> Server validates credentials
                              |
                              v
                        Generate JWT Token
                              |
                              v
                        Return token to client
                              |
                              v
User -> Protected Request (with token) -> Validate token
                                               |
                                               v
                                         Grant/Deny access
```

## Password Security

### Hashing

- Passwords are hashed using **bcrypt**
- Salt rounds: 12 (configurable)
- Plain text passwords are never stored

### Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### Best Practices

```javascript
// Never log passwords
console.log(user.password); // ❌ BAD

// Always hash before storing
const hashedPassword = await hashPassword(plainPassword); // ✅ GOOD
```

## JWT Token Security

### Token Structure

Tokens contain:
- User ID
- Email
- Issued at timestamp
- Expiration timestamp

### Token Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| Algorithm | HS256 | HMAC with SHA-256 |
| Expiration | 24h | Token validity period |
| Issuer | simple-auth-gate | Token issuer identifier |

### Security Measures

1. **Short Expiration**: Tokens expire after 24 hours
2. **Secure Secret**: Use a strong, random JWT secret (minimum 32 characters)
3. **No Sensitive Data**: Tokens don't contain passwords or sensitive info
4. **HTTPS Only**: Always transmit tokens over HTTPS in production

### Token Storage (Client-Side)

```javascript
// Recommended: HttpOnly cookie (most secure)
// Alternative: Memory (for SPAs)
// Avoid: localStorage (XSS vulnerable)
```

## Rate Limiting

### Default Limits

| Endpoint | Window | Max Requests |
|----------|--------|--------------|
| Auth routes | 15 minutes | 5 attempts |
| API routes | 15 minutes | 100 requests |

### Configuration

```javascript
// Customize in src/middleware/rateLimit.js
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many attempts'
});
```

## Input Validation

### Validated Fields

- **Email**: Valid email format, normalized
- **Password**: Strength requirements enforced
- **All inputs**: Sanitized to prevent injection

### Validation Middleware

```javascript
// All auth inputs are validated before processing
const { email, password } = validateLoginInput(req.body);
```

## Environment Security

### Required Environment Variables

```bash
# CRITICAL - Must be set in production
JWT_SECRET=your-super-secret-key-minimum-32-chars
NODE_ENV=production

# Database
DB_HOST=localhost
DB_USER=secure_user
DB_PASS=strong_password
DB_NAME=auth_db
```

### Environment File Security

1. **Never commit `.env` files**
2. Use `.env.example` as a template
3. Set environment variables in production via:
   - Platform environment settings
   - Secrets manager (AWS Secrets Manager, Vault)
   - Docker secrets

## Deployment Best Practices

### Pre-Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use strong, unique `JWT_SECRET` (32+ characters)
- [ ] Enable HTTPS/TLS
- [ ] Configure proper CORS origins
- [ ] Set secure database credentials
- [ ] Enable rate limiting
- [ ] Review and test all endpoints
- [ ] Set up logging and monitoring

### HTTPS Configuration

```javascript
// Always use HTTPS in production
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.headers['x-forwarded-proto'] !== 'https') {
      return res.redirect(`https://${req.headers.host}${req.url}`);
    }
    next();
  });
}
```

### CORS Configuration

```javascript
// Restrict origins in production
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
  credentials: true
};
```

### Security Headers

Consider adding these headers (via helmet.js or manually):

```javascript
// Content Security Policy
res.setHeader('Content-Security-Policy', "default-src 'self'");

// Prevent clickjacking
res.setHeader('X-Frame-Options', 'DENY');

// Prevent MIME sniffing
res.setHeader('X-Content-Type-Options', 'nosniff');

// XSS Protection
res.setHeader('X-XSS-Protection', '1; mode=block');
```

## Security Incident Response

### If JWT Secret is Compromised

1. Immediately rotate the JWT_SECRET
2. All existing tokens will be invalidated
3. Users will need to re-authenticate
4. Review logs for unauthorized access

### If Database is Compromised

1. Passwords are hashed - not immediately usable
2. Still recommend forcing password resets
3. Review all database access logs
4. Rotate all database credentials

## Reporting Security Issues

If you discover a security vulnerability, please:

1. **Do not** open a public issue
2. Email security concerns privately
3. Provide detailed reproduction steps
4. Allow reasonable time for fixes before disclosure

## Additional Resources

- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [Node.js Security Checklist](https://blog.risingstack.com/node-js-security-checklist/)
