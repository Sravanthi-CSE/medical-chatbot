/**
 * Analytics Model
 * Tracks system-wide analytics and statistics
 */

import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    default: Date.now,
    index: true
  },
  metrics: {
    totalUsers: {
      type: Number,
      default: 0
    },
    activeUsers: {
      type: Number,
      default: 0
    },
    totalConsultations: {
      type: Number,
      default: 0
    },
    totalMessages: {
      type: Number,
      default: 0
    },
    averageConsultationDuration: {
      type: Number,
      default: 0
    }
  },
  symptoms: {
    type: Map,
    of: Number, // symptom name -> count
    default: new Map()
  },
  severityDistribution: {
    low: { type: Number, default: 0 },
    medium: { type: Number, default: 0 },
    high: { type: Number, default: 0 },
    critical: { type: Number, default: 0 }
  },
  responseMetrics: {
    averageResponseTime: {
      type: Number,
      default: 0
    },
    errorRate: {
      type: Number,
      default: 0
    },
    apiUptime: {
      type: Number,
      default: 100
    }
  },
  topSymptoms: [
    {
      symptom: String,
      count: Number
    }
  ],
  systemHealth: {
    databaseStatus: {
      type: String,
      enum: ['healthy', 'degraded', 'down'],
      default: 'healthy'
    },
    apiStatus: {
      type: String,
      enum: ['healthy', 'degraded', 'down'],
      default: 'healthy'
    },
    lastUpdated: Date
  }
});

// Indexes
analyticsSchema.index({ date: -1 });

const Analytics = mongoose.model('Analytics', analyticsSchema);

export default Analytics;
