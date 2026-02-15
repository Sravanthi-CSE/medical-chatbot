/**
 * Database Configuration and Connection
 * Handles MongoDB connection using Mongoose
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/medicalchatbot';
const MONGODB_TIMEOUT = parseInt(process.env.MONGODB_TIMEOUT || '5000', 10);

/**
 * Connect to MongoDB
 * Retry logic with exponential backoff
 */
export const connectDB = async (retries = 3, delay = 1000) => {
  try {
    // Check if already connected
    if (mongoose.connection.readyState === 1) {
      console.log('✅ MongoDB already connected');
      return;
    }

    // Mongoose connection options
    const options = {
      serverSelectionTimeoutMS: MONGODB_TIMEOUT,
      socketTimeoutMS: MONGODB_TIMEOUT,
      maxPoolSize: 10,
      minPoolSize: 5,
      retryWrites: true,
      w: 'majority'
    };

    console.log(`🔄 Connecting to MongoDB at: ${MONGODB_URI.split('@')[1] || 'localhost'}`);

    await mongoose.connect(MONGODB_URI, options);

    console.log('✅ MongoDB Connected Successfully!');

    // Event listeners
    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB Connection Error:', error.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB Disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB Reconnected');
    });

    return mongoose.connection;
  } catch (error) {
    console.error(`❌ MongoDB Connection Failed (Attempt): ${error.message}`);

    if (retries > 0) {
      console.log(`⏳ Retrying in ${delay}ms... (${retries} retries remaining)`);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return connectDB(retries - 1, delay * 2);
    } else {
      console.error('❌ Failed to connect to MongoDB after all retries');
      throw new Error('MongoDB Connection Failed');
    }
  }
};

/**
 * Disconnect from MongoDB
 */
export const disconnectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('✅ MongoDB Disconnected');
    }
  } catch (error) {
    console.error('❌ Error disconnecting from MongoDB:', error.message);
  }
};

/**
 * Check MongoDB connection status
 */
export const checkDBHealth = async () => {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new Error('Database not connected');
    }

    // Test connection with a simple ping
    const admin = mongoose.connection.db.admin();
    const status = await admin.ping();

    return {
      connected: true,
      status: 'healthy',
      response: status,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      connected: false,
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Clear database (development only)
 */
export const clearDB = async () => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Cannot clear database in production');
  }

  try {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
    console.log('✅ Database cleared');
  } catch (error) {
    console.error('❌ Error clearing database:', error.message);
  }
};

export default mongoose;
