import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Helmet security headers middleware
 * Protects against various vulnerabilities
 */
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'http://localhost:5173', 'http://localhost:3000'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: true,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  dnsPrefetchControl: true,
  frameguard: { action: 'deny' },
  hidePoweredBy: true,
  hsts: {
    maxAge: 31536000, // 1 year in seconds
    includeSubDomains: true,
    preload: true
  },
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true
});

/**
 * CORS configuration
 * Restrict access to authorized origins only
 */
export const corsConfig = cors({
  origin: (origin, callback) => {
    const allowedOrigins = [
      'http://localhost:5173',    // Vite dev server
      'http://localhost:3000',    // Backup dev server
      'http://127.0.0.1:5173',
      'http://127.0.0.1:3000',
      'http://localhost:5000',    // Backend itself
      process.env.FRONTEND_URL,   // Production URL from env
      process.env.CORS_ORIGIN     // Legacy env variable
    ].filter(Boolean);

    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`⚠️  CORS denied for origin: ${origin}`);
      callback(new Error(`CORS policy: Origin ${origin} is not allowed`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
  maxAge: 86400 // 24 hours
});

/**
 * Request validation middleware
 * Checks Content-Type and validates request body
 */
export const requestValidator = (req, res, next) => {
  // Only validate POST, PUT, PATCH requests
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.headers['content-type'];
    
    if (!contentType || !contentType.includes('application/json')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid Content-Type. Expected application/json',
        code: 'INVALID_CONTENT_TYPE'
      });
    }
  }
  next();
};

/**
 * Request size limiter
 * Prevent large payload attacks
 */
export const payloadLimiter = (req, res, next) => {
  const maxSize = 1024 * 100; // 100KB max
  
  let size = 0;
  req.on('data', (chunk) => {
    size += chunk.length;
    if (size > maxSize) {
      req.pause();
      res.status(413).json({
        success: false,
        error: 'Payload too large',
        code: 'PAYLOAD_TOO_LARGE'
      });
    }
  });
  
  req.on('end', () => {
    next();
  });
};

/**
 * Request logging middleware
 * Logs all requests for security monitoring
 */
export const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  // Log request
  console.log(`📍 [${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log(`   IP: ${req.ip}`);
  console.log(`   Auth: ${req.user?.userId ? '✅ Authenticated' : '⚠️  Anonymous'}`);
  
  // Track response
  const originalSend = res.send;
  res.send = function (data) {
    const duration = Date.now() - startTime;
    console.log(`   Status: ${res.statusCode} (${duration}ms)`);
    return originalSend.call(this, data);
  };
  
  next();
};

/**
 * Security headers for responses
 */
export const responseSecurityHeaders = (req, res, next) => {
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Enable XSS protection
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Disable client-side caching for sensitive data
  if (req.path.includes('/auth') || req.path.includes('/profile')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  
  next();
};

export default {
  securityHeaders,
  corsConfig,
  requestValidator,
  payloadLimiter,
  requestLogger,
  responseSecurityHeaders
};
