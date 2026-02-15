/**
 * Chat Controller
 * Handles business logic for chat-related routes
 * Orchestrates between routes and services
 * Integrates with MongoDB for data persistence
 */

import { validateChatRequest, sanitizeInput } from '../utils/validation.js';
import { generateMedicalResponse } from '../services/medicalService.js';
import * as dbService from '../services/databaseService.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { checkDBHealth } from '../config/database.js';

/**
 * POST /api/chat - Handle chat message
 * Receives user message, validates it, generates AI response
 * Saves to database if MongoDB is enabled
 * @param {Object} req - Express request object
 * @param {Object} req.body - Request body
 * @param {string} req.body.message - User's message
 * @param {Object} res - Express response object
 */
export const handleChat = asyncHandler(async (req, res) => {
  const startTime = Date.now();

  // Validate request body
  const validatedRequest = validateChatRequest(req.body);
  
  // Sanitize user input
  const sanitizedMessage = sanitizeInput(validatedRequest.message);

  // Get or create user session
  let userId = validatedRequest.userId || 'anonymous';
  let consultationId = validatedRequest.sessionId;

  try {
    // Create consultation if MongoDB is enabled
    if (process.env.DB_ENABLED === 'true' && consultationId === undefined) {
      const user = await dbService.getOrCreateUser(userId);
      userId = user._id;

      // Create new consultation
      const consultation = await dbService.createConsultation(userId, 'general');
      consultationId = consultation._id;
    }
  } catch (error) {
    console.warn('Database operation failed, continuing without persistence:', error.message);
  }

  // Generate AI response
  const aiResponse = await generateMedicalResponse(sanitizedMessage, {
    maxTokens: parseInt(process.env.MAX_RESPONSE_LENGTH || 1000),
    temperature: 0.7
  });

  const processingTime = Date.now() - startTime;

  // Save user message to database
  if (process.env.DB_ENABLED === 'true' && consultationId) {
    try {
      await dbService.saveChatMessage(
        consultationId,
        userId,
        'user',
        sanitizedMessage,
        { messageType: 'medical', processingTime }
      );

      // Save bot response
      await dbService.saveChatMessage(
        consultationId,
        userId,
        'bot',
        aiResponse.reply,
        {
          messageType: 'medical',
          detectedSymptom: aiResponse.symptom,
          confidence: aiResponse.confidence,
          severity: aiResponse.severity,
          processingTime
        }
      );

      // Update consultation with analysis
      await dbService.updateConsultationAnalysis(consultationId, {
        possibleCauses: aiResponse.possibleCauses || [],
        suggestions: aiResponse.suggestions || [],
        otcMedicines: aiResponse.otcMedicines || [],
        warningSigns: aiResponse.warningSigns || [],
        confidence: aiResponse.confidence,
        severity: aiResponse.severity
      });
    } catch (error) {
      console.warn('Failed to save to database, but continuing:', error.message);
    }
  }

  // Log request (for monitoring/analytics)
  console.log(`[CHAT] User: "${sanitizedMessage.substring(0, 50)}..." | Response Type: ${aiResponse.source} | Time: ${processingTime}ms`);

  // Return response
  res.status(200).json({
    success: true,
    data: {
      message: sanitizedMessage,
      reply: aiResponse.reply,
      severity: aiResponse.severity || 'unknown',
      confidence: aiResponse.confidence || 0.5,
      timestamp: new Date().toISOString(),
      processingTime,
      // Session data
      userId,
      consultationId,
      // Medical analysis
      ...(aiResponse.possibleCauses && { possibleCauses: aiResponse.possibleCauses }),
      ...(aiResponse.suggestions && { suggestions: aiResponse.suggestions })
    }
  });
});

/**
 * GET /api/chat/health - Health check endpoint
 * Verifies backend is running and checks database connection
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const healthCheck = asyncHandler(async (req, res) => {
  let dbHealth = null;

  // Check database health if enabled
  if (process.env.DB_ENABLED === 'true') {
    try {
      dbHealth = await checkDBHealth();
    } catch (error) {
      dbHealth = {
        connected: false,
        status: 'unhealthy',
        error: error.message
      };
    }
  }

  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      service: 'Medical Chatbot Backend',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      database: dbHealth || { status: 'disabled', message: 'Database is disabled' }
    }
  });
});

/**
 * POST /api/chat/batch - Handle multiple chat messages at once
 * Useful for processing multiple queries or conversation history
 * @param {Object} req - Express request object
 * @param {Array} req.body.messages - Array of messages to process
 * @param {Object} res - Express response object
 */
export const handleBatchChat = asyncHandler(async (req, res) => {
  const { messages } = req.body;

  // Validate batch request
  if (!Array.isArray(messages)) {
    throw new AppError('Messages must be an array', 400);
  }

  if (messages.length === 0) {
    throw new AppError('Messages array cannot be empty', 400);
  }

  if (messages.length > 10) {
    throw new AppError('Maximum 10 messages per batch', 400);
  }

  // Process each message
  const responses = await Promise.all(
    messages.map(async (msg) => {
      try {
        validateChatRequest({ message: msg });
        const sanitized = sanitizeInput(msg);
        const response = await generateMedicalResponse(sanitized);
        
        return {
          message: sanitized,
          reply: response.reply,
          severity: response.severity,
          success: true
        };
      } catch (error) {
        return {
          message: msg,
          error: error.message,
          success: false
        };
      }
    })
  );

  // Return batch responses
  res.status(200).json({
    success: true,
    data: {
      processed: responses.filter(r => r.success).length,
      failed: responses.filter(r => !r.success).length,
      responses: responses,
      timestamp: new Date().toISOString()
    }
  });
});

/**
 * GET /api/chat/info - Get information about medical chatbot capabilities
 * Returns info about supported symptoms, API capabilities
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getChatbotInfo = asyncHandler(async (req, res) => {
  // Get analytics data if database is enabled
  let analytics = null;
  if (process.env.DB_ENABLED === 'true') {
    try {
      analytics = await dbService.getAnalyticsData();
    } catch (error) {
      console.warn('Failed to fetch analytics:', error.message);
      analytics = null;
    }
  }

  res.status(200).json({
    success: true,
    data: {
      name: 'Medical AI Chatbot',
      version: '1.0.0',
      capabilities: [
        'Symptom analysis',
        'Medical information',
        'Health guidance',
        'Emergency alerts',
        'Persistent consultation history',
        'MongoDB data persistence'
      ],
      supportedSymptoms: [
        'fever',
        'cough',
        'headache',
        'chest_pain',
        'fatigue',
        'and 15+ more'
      ],
      limitations: [
        'Not a substitute for professional medical advice',
        'Cannot provide official diagnosis',
        'Emergency cases should call 911',
        'For medical emergencies, seek immediate professional help'
      ],
      maxMessageLength: 5000,
      responseTime: '< 1 second',
      disclaimer: 'This service is for informational purposes only. Always consult a qualified healthcare professional for medical advice.',
      database: process.env.DB_ENABLED === 'true' ? 'MongoDB (Enabled)' : 'In-Memory (Disabled)',
      ...(analytics && { analytics }),
      timestamp: new Date().toISOString()
    }
  });
});
