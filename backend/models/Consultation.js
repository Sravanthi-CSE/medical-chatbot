/**
 * Consultation Model
 * Stores complete consultation sessions with medical data
 */

import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  primarySymptom: {
    type: String,
    required: true,
    index: true
  },
  secondarySymptoms: [String],
  messageCount: {
    type: Number,
    default: 0
  },
  analysis: {
    possibleCauses: [String],
    suggestions: [String],
    otcMedicines: [String],
    warningSigns: [String]
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.5
  },
  followUpQuestions: [String],
  status: {
    type: String,
    enum: ['active', 'closed', 'archived'],
    default: 'active'
  },
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  closedAt: Date,
  duration: Number // in seconds
});

// Calculate duration when consultation is closed
consultationSchema.pre('save', function (next) {
  if (this.closedAt && this.createdAt) {
    this.duration = Math.floor((this.closedAt - this.createdAt) / 1000);
  }
  this.updatedAt = Date.now();
  next();
});

// Indexes for efficient queries
consultationSchema.index({ userId: 1, createdAt: -1 });
consultationSchema.index({ primarySymptom: 1, createdAt: -1 });
consultationSchema.index({ status: 1 });

const Consultation = mongoose.model('Consultation', consultationSchema);

export default Consultation;
