/**
 * Chat Routes
 * Defines all chat-related API routes
 * Uses MVC pattern with controllers handling business logic
 */

import express from 'express';
import {
  handleChat,
  healthCheck,
  handleBatchChat,
  getChatbotInfo
} from '../controllers/chatController.js';

const router = express.Router();

/**
 * POST /api/chat
 * Main chat endpoint
 * Accepts: { "message": "user message" }
 * Returns: { "success": true, "data": { "reply": "response" } }
 */
router.post('/', handleChat);

/**
 * GET /api/chat/health
 * Health check endpoint
 * Returns: { "status": "healthy", ... }
 */
router.get('/health', healthCheck);

/**
 * POST /api/chat/batch
 * Batch processing endpoint
 * Accepts: { "messages": ["message1", "message2", ...] }
 * Returns: { "processed": 2, "failed": 0, "responses": [...] }
 */
router.post('/batch', handleBatchChat);

/**
 * GET /api/chat/info
 * Get chatbot information and capabilities
 * Returns: { "name": "Medical AI Chatbot", "capabilities": [...] }
 */
router.get('/info', getChatbotInfo);

export default router;
