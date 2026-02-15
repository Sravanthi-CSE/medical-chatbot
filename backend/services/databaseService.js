/**
 * Database Service
 * Handles all database operations for consultations, messages, and analytics
 */

import Consultation from '../models/Consultation.js';
import ChatMessage from '../models/ChatMessage.js';
import User from '../models/User.js';
import Analytics from '../models/Analytics.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Create or retrieve user session
 * @param {string} userId - User ID (can be anonymous session ID for demo)
 * @param {Object} userData - User information
 * @returns {Promise<Object>} User object
 */
export const getOrCreateUser = async (userId, userData = {}) => {
  try {
    // For demo purposes, we'll use session-based users if not authenticated
    if (!userId || userId === 'anonymous') {
      return {
        _id: 'anonymous_' + Date.now(),
        email: 'anonymous@demo.local',
        name: userData.name || 'Anonymous User'
      };
    }

    // Try to find existing user
    let user = await User.findById(userId);
    if (user) return user;

    // Create new user if doesn't exist
    user = new User({
      name: userData.name || 'New User',
      email: userData.email || `user_${Date.now()}@demo.local`,
      password: userData.password || 'demo123'
    });

    await user.save();
    return user;
  } catch (error) {
    console.error('Error in getOrCreateUser:', error.message);
    throw new AppError('Failed to process user session', 500);
  }
};

/**
 * Create a new consultation session
 * @param {string} userId - User ID
 * @param {string} primarySymptom - Primary symptom
 * @returns {Promise<Object>} Consultation object
 */
export const createConsultation = async (userId, primarySymptom) => {
  try {
    const consultation = new Consultation({
      userId,
      primarySymptom,
      status: 'active'
    });

    await consultation.save();
    return consultation;
  } catch (error) {
    console.error('Error creating consultation:', error.message);
    throw new AppError('Failed to create consultation', 500);
  }
};

/**
 * Save chat message to database
 * @param {string} consultationId - Consultation ID
 * @param {string} userId - User ID
 * @param {string} sender - 'user' or 'bot'
 * @param {string} message - Message text
 * @param {Object} metadata - Additional metadata
 * @returns {Promise<Object>} Saved message
 */
export const saveChatMessage = async (consultationId, userId, sender, message, metadata = {}) => {
  try {
    const chatMessage = new ChatMessage({
      consultationId,
      userId,
      sender,
      message,
      messageType: metadata.messageType || 'medical',
      metadata: {
        detectedSymptom: metadata.detectedSymptom,
        confidence: metadata.confidence || 0.5,
        severity: metadata.severity || 'medium',
        processingTime: metadata.processingTime || 0
      }
    });

    await chatMessage.save();

    // Update consultation message count
    if (consultationId !== 'anonymous') {
      await Consultation.findByIdAndUpdate(
        consultationId,
        { $inc: { messageCount: 1 } },
        { new: true }
      );
    }

    return chatMessage;
  } catch (error) {
    console.error('Error saving chat message:', error.message);
    // Don't throw error, just log it - chat should continue even if DB fails
    console.warn('Chat message not saved to database, but response sent to user');
    return null;
  }
};

/**
 * Get chat history for a consultation
 * @param {string} consultationId - Consultation ID
 * @returns {Promise<Array>} Array of messages
 */
export const getChatHistory = async (consultationId, limit = 50) => {
  try {
    const messages = await ChatMessage.find({ consultationId })
      .sort({ createdAt: 1 })
      .limit(limit)
      .lean();

    return messages;
  } catch (error) {
    console.error('Error fetching chat history:', error.message);
    return [];
  }
};

/**
 * Close a consultation
 * @param {string} consultationId - Consultation ID
 * @param {Object} finalData - Final consultation data
 * @returns {Promise<Object>} Updated consultation
 */
export const closeConsultation = async (consultationId, finalData = {}) => {
  try {
    const consultation = await Consultation.findByIdAndUpdate(
      consultationId,
      {
        status: 'closed',
        closedAt: new Date(),
        severity: finalData.severity || 'medium',
        confidence: finalData.confidence || 0.5,
        followUpQuestions: finalData.followUpQuestions || [],
        notes: finalData.notes || ''
      },
      { new: true }
    );

    return consultation;
  } catch (error) {
    console.error('Error closing consultation:', error.message);
    return null;
  }
};

/**
 * Update consultation with medical analysis
 * @param {string} consultationId - Consultation ID
 * @param {Object} analysis - Medical analysis data
 * @returns {Promise<Object>} Updated consultation
 */
export const updateConsultationAnalysis = async (consultationId, analysis) => {
  try {
    const consultation = await Consultation.findByIdAndUpdate(
      consultationId,
      {
        analysis: {
          possibleCauses: analysis.possibleCauses || [],
          suggestions: analysis.suggestions || [],
          otcMedicines: analysis.otcMedicines || [],
          warningSigns: analysis.warningSigns || []
        },
        confidence: analysis.confidence || 0.5,
        severity: analysis.severity || 'medium'
      },
      { new: true }
    );

    return consultation;
  } catch (error) {
    console.error('Error updating consultation analysis:', error.message);
    return null;
  }
};

/**
 * Get user consultations
 * @param {string} userId - User ID
 * @param {number} limit - Maximum number of consultations
 * @returns {Promise<Array>} Array of consultations
 */
export const getUserConsultations = async (userId, limit = 20) => {
  try {
    const consultations = await Consultation.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('-__v')
      .lean();

    return consultations;
  } catch (error) {
    console.error('Error fetching user consultations:', error.message);
    return [];
  }
};

/**
 * Get analytics data
 * @returns {Promise<Object>} Analytics data
 */
export const getAnalyticsData = async () => {
  try {
    const totalConsultations = await Consultation.countDocuments({ status: { $ne: 'archived' } });
    const totalMessages = await ChatMessage.countDocuments();
    const totalUsers = await User.countDocuments();

    // Get symptom statistics
    const symptoms = await Consultation.aggregate([
      { $group: { _id: '$primarySymptom', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Get severity distribution
    const severityDist = await Consultation.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } }
    ]);

    return {
      totalConsultations,
      totalMessages,
      totalUsers,
      topSymptoms: symptoms,
      severityDistribution: severityDist,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error fetching analytics:', error.message);
    return {
      totalConsultations: 0,
      totalMessages: 0,
      totalUsers: 0,
      topSymptoms: [],
      severityDistribution: [],
      error: 'Analytics unavailable'
    };
  }
};

/**
 * Record analytics event
 * @param {string} event - Event type
 * @param {Object} data - Event data
 */
export const recordAnalyticsEvent = async (event, data = {}) => {
  try {
    // Log to console for development
    console.log(`[ANALYTICS] ${event}:`, data);

    // Optionally save to database (can be implemented asynchronously)
    // await Analytics.updateOne(
    //   { date: new Date().toDateString() },
    //   { $inc: { 'metrics.totalMessages': 1 } },
    //   { upsert: true }
    // );
  } catch (error) {
    console.error('Error recording analytics:', error.message);
  }
};

export default {
  getOrCreateUser,
  createConsultation,
  saveChatMessage,
  getChatHistory,
  closeConsultation,
  updateConsultationAnalysis,
  getUserConsultations,
  getAnalyticsData,
  recordAnalyticsEvent
};
