import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/api/chat/health';
  },
  keyGenerator: (req) => {
    // Use user ID if authenticated, otherwise use IP provided by helper
    if (req.user?.userId) {
      return req.user.userId;
    }
    // Use the provided ipKeyGenerator for proper IPv6 handling
    return ipKeyGenerator(req);
  }
});

/**
 * Strict rate limiter for authentication endpoints
 * 5 attempts per 15 minutes per IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: 'Too many login attempts, please try again after 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Don't skip - strict limits for auth
    return false;
  }
});

/**
 * Chat endpoint rate limiter
 * 50 messages per 1 hour per user
 */
export const chatLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // limit to 50 messages per hour
  message: 'Message limit exceeded. Please try again in 1 hour.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    if (req.user?.userId) {
      return req.user.userId;
    }
    return ipKeyGenerator(req);
  }
});

/**
 * Batch chat limiter - stricter than regular chat
 * 10 batch requests per hour
 */
export const batchLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // limit to 10 batch requests per hour
  message: 'Batch limit exceeded. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    if (req.user?.userId) {
      return req.user.userId;
    }
    return ipKeyGenerator(req);
  }
});

/**
 * Download/Export limiter
 * 20 exports per hour per user
 */
export const exportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // limit to 20 exports per hour
  message: 'Export limit exceeded. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    if (req.user?.userId) {
      return req.user.userId;
    }
    return ipKeyGenerator(req);
  }
});

export default {
  apiLimiter,
  authLimiter,
  chatLimiter,
  batchLimiter,
  exportLimiter
};
