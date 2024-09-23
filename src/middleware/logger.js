const env = require('../config/env');

/**
 * Generate timestamp in ISO format
 * @returns {string} ISO timestamp
 */
const getTimestamp = () => {
  return new Date().toISOString();
};

/**
 * Get client IP address from request
 * @param {object} req - Express request object
 * @returns {string} Client IP address
 */
const getClientIP = (req) => {
  return req.ip || 
         req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 
         req.connection?.remoteAddress || 
         'unknown';
};

/**
 * Format bytes to human readable string
 * @param {number} bytes - Number of bytes
 * @returns {string} Formatted string
 */
const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '-';
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
};

/**
 * Log formats
 */
const formats = {
  /**
   * Combined format (Apache-like)
   */
  combined: (req, res, responseTime) => {
    const ip = getClientIP(req);
    const method = req.method;
    const url = req.originalUrl || req.url;
    const status = res.statusCode;
    const contentLength = res.get('content-length') || '-';
    const referrer = req.headers.referer || req.headers.referrer || '-';
    const userAgent = req.headers['user-agent'] || '-';
    
    return `${ip} - - [${getTimestamp()}] "${method} ${url} HTTP/${req.httpVersion}" ${status} ${contentLength} "${referrer}" "${userAgent}"`;
  },
  
  /**
   * Short format
   */
  short: (req, res, responseTime) => {
    const method = req.method;
    const url = req.originalUrl || req.url;
    const status = res.statusCode;
    
    return `${method} ${url} ${status} - ${responseTime}ms`;
  },
  
  /**
   * Dev format (colorized for development)
   */
  dev: (req, res, responseTime) => {
    const method = req.method;
    const url = req.originalUrl || req.url;
    const status = res.statusCode;
    const contentLength = formatBytes(parseInt(res.get('content-length') || 0));
    
    // Status color
    let statusColor = '\x1b[32m'; // Green for 2xx
    if (status >= 500) statusColor = '\x1b[31m'; // Red for 5xx
    else if (status >= 400) statusColor = '\x1b[33m'; // Yellow for 4xx
    else if (status >= 300) statusColor = '\x1b[36m'; // Cyan for 3xx
    
    const reset = '\x1b[0m';
    const dim = '\x1b[2m';
    
    return `${method} ${url} ${statusColor}${status}${reset} ${dim}${responseTime}ms${reset} ${dim}${contentLength}${reset}`;
  },
  
  /**
   * JSON format
   */
  json: (req, res, responseTime) => {
    return JSON.stringify({
      timestamp: getTimestamp(),
      method: req.method,
      url: req.originalUrl || req.url,
      status: res.statusCode,
      responseTime: `${responseTime}ms`,
      contentLength: res.get('content-length') || null,
      ip: getClientIP(req),
      userAgent: req.headers['user-agent'] || null,
      userId: req.user?.id || null
    });
  }
};

/**
 * Create request logger middleware
 * @param {object} options - Logger options
 * @param {string} options.format - Log format (combined, short, dev, json)
 * @param {function} options.skip - Function to skip logging
 * @param {NodeJS.WriteStream} options.stream - Output stream
 * @returns {function} Express middleware
 */
const createLogger = (options = {}) => {
  const {
    format = env.isDevelopment ? 'dev' : 'combined',
    skip = null,
    stream = process.stdout
  } = options;
  
  const formatter = typeof format === 'function' ? format : formats[format] || formats.combined;
  
  return (req, res, next) => {
    // Skip logging if skip function returns true
    if (skip && skip(req, res)) {
      return next();
    }
    
    const startTime = Date.now();
    
    // Store original end function
    const originalEnd = res.end;
    
    // Override end function to log after response
    res.end = function(...args) {
      const responseTime = Date.now() - startTime;
      const logLine = formatter(req, res, responseTime);
      
      // Write to stream
      stream.write(logLine + '\n');
      
      // Call original end
      return originalEnd.apply(this, args);
    };
    
    next();
  };
};

/**
 * Default request logger
 */
const requestLogger = createLogger();

/**
 * Log authentication events
 * @param {string} event - Event type
 * @param {object} data - Event data
 */
const logAuthEvent = (event, data = {}) => {
  const logEntry = {
    timestamp: getTimestamp(),
    type: 'auth',
    event,
    ...data
  };
  
  if (env.isDevelopment) {
    console.log(`[AUTH] ${event}:`, JSON.stringify(data));
  } else {
    console.log(JSON.stringify(logEntry));
  }
};

/**
 * Log security events
 * @param {string} event - Event type
 * @param {object} data - Event data
 */
const logSecurityEvent = (event, data = {}) => {
  const logEntry = {
    timestamp: getTimestamp(),
    type: 'security',
    event,
    ...data
  };
  
  // Security events always logged
  console.warn(JSON.stringify(logEntry));
};

module.exports = {
  createLogger,
  requestLogger,
  logAuthEvent,
  logSecurityEvent,
  formats
};
