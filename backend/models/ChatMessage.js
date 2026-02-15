/**
 * ChatMessage Model
 * Stores individual messages in a conversation
 */

import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  consultationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Consultation',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: String,
    enum: ['user', 'bot'],
    required: true
  },
  message: {
    type: String,
    required: true,
    maxlength: [5000, 'Message cannot exceed 5000 characters']
  },
  messageType: {
    type: String,
    enum: ['greeting', 'medical', 'followup', 'clarification', 'acknowledgment'],
    default: 'medical'
  },
  metadata: {
    detectedSymptom: String,
    confidence: Number, // 0-1
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium'
    },
    processingTime: Number // in milliseconds
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true // For faster queries
  }
});

// Indexes for efficient queries
chatMessageSchema.index({ userId: 1, createdAt: -1 });
chatMessageSchema.index({ consultationId: 1, createdAt: 1 });

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

export default ChatMessage;
