/**
 * Medical Chatbot Backend Server
 * Production-ready Node.js + Express server
 * Handles API requests for medical AI chatbot frontend
 * 
 * Features:
 * - CORS enabled for cross-origin requests
 * - Environment variables via dotenv
 * - Error handling middleware
 * - Request validation and sanitization
 * - MongoDB integration for data persistence
 * - Ready for OpenAI/Gemini API integration
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Import routes and middleware
import chatRoutes from './routes/chat.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { connectDB, checkDBHealth } from './config/database.js';
import {
  securityHeaders,
  corsConfig,
  requestValidator,
  requestLogger,
  responseSecurityHeaders
} from './middleware/securityHeaders.js';
import {
  apiLimiter,
  authLimiter,
  chatLimiter,
  batchLimiter
} from './middleware/rateLimiter.js';
import {
  optionalAuthMiddleware
} from './middleware/authMiddleware.js';

// Load environment variables
dotenv.config();

// Get __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================
// Initialize Express Application
// ============================================
const app = express();
const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || 'localhost';
const NODE_ENV = process.env.NODE_ENV || 'development';
const DB_ENABLED = process.env.DB_ENABLED === 'true';

// ============================================
// Middleware Setup - Security First
// ============================================

// 1. Security Headers (Helmet)
app.use(securityHeaders);

// 2. CORS Configuration
app.use(corsConfig);

// 3. Request Logging
app.use(requestLogger);

// 4. Response Security Headers
app.use(responseSecurityHeaders);

// 5. Request Content-Type Validation
app.use(requestValidator);

// 6. Body Parser Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// 7. Optional Authentication (extracts token if present)
app.use(optionalAuthMiddleware);

// 8. Global API Rate Limiter
app.use(apiLimiter);

// ============================================
// Static Files (Optional)
// ============================================
// Serve static files from public directory if needed
// app.use(express.static(path.join(__dirname, '../public')));

// ============================================
// API Routes
// ============================================

/**
 * Health Check Route
 * Simple endpoint to verify server is running
 */
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * Root Route
 * API information and documentation
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Medical Chatbot Backend API',
    version: '1.0.0',
    environment: NODE_ENV,
    endpoints: {
      healthCheck: 'GET /health',
      chatEndpoint: 'POST /api/chat',
      chatHealth: 'GET /api/chat/health',
      chatInfo: 'GET /api/chat/info',
      batchChat: 'POST /api/chat/batch'
    },
    documentation: 'See README.md for full API documentation'
  });
});

/**
 * Chat API Routes
 * All routes prefixed with /api/chat
 * Routes include dedicated rate limiting
 */
// Apply chat limiter to regular chat messages
app.use('/api/chat', chatLimiter);
// Mount chat routes
app.use('/api/chat', chatRoutes);

// ============================================
// Error Handling & Fallbacks
// ============================================

// 404 Not Found Handler
// Catches all unmatched routes
app.use(notFoundHandler);

// Global Error Handler
// Must be last middleware
app.use(errorHandler);

// ============================================
// Server Initialization
// ============================================

/**
 * Start the server
 * Listens for incoming requests on specified port
/**
 * Start Server with Database Connection
 */
const startServer = async () => {
  try {
    // Connect to MongoDB if enabled
    if (DB_ENABLED) {
      console.log('🔄 Initializing database connection...');
      await connectDB();
    } else {
      console.log('⚠️  Database disabled - running in memory mode');
    }

    // Start Express server
    const server = app.listen(PORT, HOST, () => {
      console.log('');
      console.log('╔════════════════════════════════════════════════════════╗');
      console.log('║     Medical Chatbot Backend Server Started ✓            ║');
      console.log('╚════════════════════════════════════════════════════════╝');
      console.log('');
      console.log(`📍 Server URL: http://${HOST}:${PORT}`);
      console.log(`⚙️  Environment: ${NODE_ENV}`);
      console.log(`💾 Database: ${DB_ENABLED ? 'Enabled (MongoDB)' : 'Disabled'}`);
      console.log(`🔓 Security: Headers, Rate Limiting, JWT enabled`);
      console.log('');
      console.log('Available Routes:');
      console.log('  📌 GET  /                    - API information');
      console.log('  💊 POST /api/chat            - Send medical query');
      console.log('  🏥 GET  /api/chat/health    - Health check');
      console.log('  ℹ️  GET  /api/chat/info      - Chatbot capabilities');
      console.log('  📦 POST /api/chat/batch     - Batch requests');
      console.log('');
      console.log('💡 Tip: Test with cURL or Postman');
      console.log('   curl -X POST http://localhost:5000/api/chat');
      console.log('        -H "Content-Type: application/json"');
      console.log('        -d \'{"message": "I have fever"}\'');
      console.log('');
    });

    /**
     * Graceful Shutdown Handler
     * Properly closes server and database on termination signals
     */
    process.on('SIGTERM', async () => {
      console.log('SIGTERM received. Closing server gracefully...');
      server.close(async () => {
        if (DB_ENABLED) {
          await connectDB.disconnect?.();
        }
        console.log('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      console.log('SIGINT received. Closing server gracefully...');
      server.close(async () => {
        if (DB_ENABLED) {
          await connectDB.disconnect?.();
        }
        console.log('Server closed');
        process.exit(0);
      });
    });

    /**
     * Unhandled Promise Rejection Handler
     * Catches unhandled async errors
     */
    process.on('unhandledRejection', (err) => {
      console.error('Unhandled Rejection:', err);
      process.exit(1);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;
