import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const SECRET_KEY = process.env.SESSION_SECRET || 'your_secret_key_change_in_production';

/**
 * Generate JWT token for user
 * @param {string} userId - User ID
 * @param {object} userData - Additional user data
 * @returns {string} JWT token
 */
export const generateToken = (userId, userData = {}) => {
  try {
    const payload = {
      userId,
      timestamp: Date.now(),
      ...userData
    };
    
    const token = jwt.sign(payload, SECRET_KEY, {
      expiresIn: process.env.JWT_EXPIRY || '24h',
      algorithm: 'HS256'
    });
    
    return token;
  } catch (error) {
    console.error('❌ Token generation error:', error.message);
    throw new Error('Failed to generate authentication token');
  }
};

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {object} Decoded token payload
 */
export const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, SECRET_KEY, {
      algorithms: ['HS256']
    });
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token has expired. Please login again.');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Invalid token. Authentication failed.');
    }
    throw error;
  }
};

/**
 * Express middleware to verify JWT token
 * Expects token in:
 * 1. Authorization header: "Bearer <token>"
 * 2. Query parameter: ?token=<token>
 * 3. Cookie: jwt=<token>
 */
export const authMiddleware = (req, res, next) => {
  try {
    // Get token from Authorization header
    let token = null;
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7); // Remove 'Bearer ' prefix
    }
    
    // Fallback: get from query parameter (for testing)
    if (!token && req.query.token) {
      token = req.query.token;
    }
    
    // Fallback: get from cookie (if using session cookies)
    if (!token && req.cookies && req.cookies.jwt) {
      token = req.cookies.jwt;
    }
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Missing token.',
        code: 'MISSING_TOKEN'
      });
    }
    
    // Verify token
    const decoded = verifyToken(token);
    
    // Attach user info to request
    req.user = decoded;
    next();
    
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: error.message || 'Authentication failed',
      code: 'AUTH_FAILED'
    });
  }
};

/**
 * Optional auth middleware - doesn't fail if no token, but verifies if present
 */
export const optionalAuthMiddleware = (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }
    
    if (token) {
      const decoded = verifyToken(token);
      req.user = decoded;
    }
    
    next();
  } catch (error) {
    console.warn('⚠️  Optional auth failed:', error.message);
    // Don't fail, just continue without user
    next();
  }
};

/**
 * Extract user ID from request (with fallback to anonymous)
 */
export const getUserId = (req) => {
  return req.user?.userId || `anonymous_${Date.now()}`;
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (req) => {
  return !!req.user?.userId;
};

export default {
  generateToken,
  verifyToken,
  authMiddleware,
  optionalAuthMiddleware,
  getUserId,
  isAuthenticated
};
