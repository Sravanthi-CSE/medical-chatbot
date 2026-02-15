/**
 * Validation Utilities
 * Provides input validation functions for request data
 */

import { AppError } from '../middleware/errorHandler.js';

/**
 * Validate message input
 * Checks if message exists, is a string, and meets length requirements
 * @param {string} message - Message to validate
 * @throws {AppError} If validation fails
 * @returns {boolean} True if valid
 */
export const validateMessage = (message) => {
  // Check if message exists
  if (!message) {
    throw new AppError('Message is required', 400);
  }

  // Check if message is string
  if (typeof message !== 'string') {
    throw new AppError('Message must be a string', 400);
  }

  // Trim and check length
  const trimmedMessage = message.trim();
  
  if (trimmedMessage.length === 0) {
    throw new AppError('Message cannot be empty', 400);
  }

  if (trimmedMessage.length < 2) {
    throw new AppError('Message must be at least 2 characters long', 400);
  }

  if (trimmedMessage.length > 5000) {
    throw new AppError('Message cannot exceed 5000 characters', 400);
  }

  return true;
};

/**
 * Validate chat request body
 * Ensures all required fields are present
 * @param {Object} body - Request body to validate
 * @throws {AppError} If validation fails
 * @returns {Object} Validated and cleaned body
 */
export const validateChatRequest = (body) => {
  // Check if body exists
  if (!body || typeof body !== 'object') {
    throw new AppError('Request body must be JSON', 400);
  }

  // Validate message field
  validateMessage(body.message);

  // Return cleaned body
  return {
    message: body.message.trim(),
    // Optional fields
    userId: body.userId || null,
    sessionId: body.sessionId || null,
    context: body.context || {}
  };
};

/**
 * Validate user input for SQL/XSS prevention
 * Sanitizes potentially dangerous characters
 * @param {string} input - Input to sanitize
 * @returns {string} Sanitized input
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') {
    return input;
  }

  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&') // Escape special regex characters
    .trim();
};

/**
 * Validate optional API parameters
 * @param {Object} params - Parameters to validate
 * @returns {Object} Validated parameters
 */
export const validateAPIParams = (params = {}) => {
  const validated = {
    maxTokens: 1000,
    temperature: 0.7,
    model: 'gpt-3.5-turbo'
  };

  if (params.maxTokens && typeof params.maxTokens === 'number') {
    validated.maxTokens = Math.min(params.maxTokens, 2000);
  }

  if (params.temperature && typeof params.temperature === 'number') {
    validated.temperature = Math.max(0, Math.min(params.temperature, 1));
  }

  if (params.model && typeof params.model === 'string') {
    validated.model = params.model;
  }

  return validated;
};
