# MongoDB Integration Guide

## Overview
Your Medical Chatbot backend now fully supports MongoDB for persistent data storage. This guide explains the database setup, models, and how to use them.

## Table of Contents
1. [Quick Start](#quick-start)
2. [Database Models](#database-models)
3. [Configuration](#configuration)
4. [Features](#features)
5. [Troubleshooting](#troubleshooting)

## Quick Start

### 1. Install MongoDB Locally (Optional for Development)

**Windows:**
```bash
# Using Chocolatey
choco install mongodb-community

# Or download from: https://www.mongodb.com/try/download/community
```

**macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

### 2. Start MongoDB Locally
```bash
# Windows
mongod --dbpath "C:\data\db"

# macOS/Linux
mongod
```

### 3. Enable Database in Backend

Edit `backend/.env`:
```env
DB_ENABLED=true
MONGODB_URI=mongodb://localhost:27017/medicalchatbot
```

### 4. Start Backend Server
```bash
cd backend
npm run dev
```

The server will automatically:
- Connect to MongoDB
- Create necessary collections
- Initialize indexes for performance

## Database Models

### 1. **User Model**
Stores user account information and authentication.

**Fields:**
```javascript
{
  name: String,                    // User's full name
  email: String (unique),          // Email address
  password: String (hashed),       // bcryptjs encrypted
  profile: {
    age: Number,
    bloodType: String,
    height: String,
    weight: String,
    medicalHistory: [String],
    allergies: [String]
  },
  consultations: Number,           // Count of consultations
  lastConsultation: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### 2. **Consultation Model**
Represents a complete medical consultation session.

**Fields:**
```javascript
{
  userId: ObjectId,                // Reference to User
  primarySymptom: String,          // Main symptom reported
  secondarySymptoms: [String],     // Additional symptoms
  messageCount: Number,            // Number of messages
  analysis: {
    possibleCauses: [String],
    suggestions: [String],
    otcMedicines: [String],
    warningSigns: [String]
  },
  severity: String (low|medium|high|critical),
  confidence: Number (0-1),
  followUpQuestions: [String],
  status: String (active|closed|archived),
  notes: String,
  createdAt: Date,
  updatedAt: Date,
  closedAt: Date,
  duration: Number                 // in seconds
}
```

### 3. **ChatMessage Model**
Individual messages within a consultation.

**Fields:**
```javascript
{
  consultationId: ObjectId,        // Reference to Consultation
  userId: ObjectId,                // Reference to User
  sender: String (user|bot),
  message: String,
  messageType: String (greeting|medical|followup|etc),
  metadata: {
    detectedSymptom: String,
    confidence: Number (0-1),
    severity: String,
    processingTime: Number         // in ms
  },
  createdAt: Date
}
```

### 4. **Analytics Model**
System-wide analytics and statistics.

**Fields:**
```javascript
{
  date: Date,
  metrics: {
    totalUsers: Number,
    activeUsers: Number,
    totalConsultations: Number,
    totalMessages: Number,
    averageConsultationDuration: Number
  },
  symptoms: Map<String, Number>,   // symptom name -> count
  severityDistribution: {
    low: Number,
    medium: Number,
    high: Number,
    critical: Number
  },
  responseMetrics: {
    averageResponseTime: Number,
    errorRate: Number,
    apiUptime: Number
  },
  topSymptoms: [{ symptom, count }],
  systemHealth: {
    databaseStatus: String,
    apiStatus: String,
    lastUpdated: Date
  }
}
```

## Configuration

### Environment Variables

**Development (.env or .env.local):**
```env
# Database
MONGODB_URI=mongodb://localhost:27017/medicalchatbot
MONGODB_TIMEOUT=5000
DB_ENABLED=true
NODE_ENV=development
```

**Production (Atlas Cloud Database):**
```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/medicalchatbot?retryWrites=true&w=majority
MONGODB_TIMEOUT=10000
DB_ENABLED=true
NODE_ENV=production
```

### Connection String Examples

**Local MongoDB:**
```
mongodb://localhost:27017/medicalchatbot
```

**MongoDB Atlas (Cloud):**
```
mongodb+srv://username:password@cluster0.mongodb.net/medicalchatbot?retryWrites=true&w=majority
```

**Docker MongoDB:**
```
mongodb://mongo:27017/medicalchatbot
```

## Features

### 1. Automatic Data Persistence
When a user sends a message:
1. User message is saved to ChatMessage collection
2. Bot response is saved immediately after
3. Consultation is updated with analysis
4. Statistics are tracked automatically

### 2. Session Management
- Each consultation gets a unique ID
- Users are automatically created if needed
- Sessions persist across browser refreshes
- Full conversation history is maintained

### 3. Analytics
Access analytics via:
```bash
GET http://localhost:5000/api/chat/info
```

Returns:
```json
{
  "success": true,
  "data": {
    "analytics": {
      "totalConsultations": 42,
      "totalMessages": 128,
      "totalUsers": 15,
      "topSymptoms": [
        { "symptom": "fever", "count": 12 },
        { "symptom": "cough", "count": 8 }
      ],
      "severityDistribution": [
        { "_id": "medium", "count": 25 }
      ]
    }
  }
}
```

### 4. Health Checks
```bash
GET http://localhost:5000/api/chat/health
```

Returns database status:
```json
{
  "success": true,
  "data": {
    "database": {
      "connected": true,
      "status": "healthy"
    }
  }
}
```

### 5. Graceful Error Handling
- If database is unavailable, chat continues with in-memory mode
- No user-facing errors from database issues
- Automatic retry logic with exponential backoff
- Detailed logging for debugging

## API Usage

### Creating a Consultation
**Automatic** - created on first message:
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "I have a fever"}'
```

Response includes:
```json
{
  "consultationId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "userId": "user_123",
  "data": { ... }
}
```

### Saving Custom User Data
```javascript
import * as dbService from './services/databaseService.js';

// Create user with profile
const user = await dbService.getOrCreateUser('user123', {
  name: 'John Doe',
  email: 'john@example.com',
  password: 'securePassword'
});

// Get user consultations
const consultations = await dbService.getUserConsultations(user._id);

// Close consultation
await dbService.closeConsultation(consultationId, {
  severity: 'medium',
  confidence: 0.85,
  notes: 'Follow up in 1 week'
});
```

## Running Tests

### Test Database Connection
```bash
curl http://localhost:5000/api/chat/health
```

### Test Full Chat Flow
```bash
# Test message saving
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "I have fever"}'

# Check analytics
curl http://localhost:5000/api/chat/info
```

### MongoDB Query Examples
```javascript
// Connect to MongoDB
mongo mongodb://localhost:27017/medicalchatbot

// Find all consultations
db.consultations.find()

// Get consultations for specific user
db.consultations.find({ userId: ObjectId("...") })

// Get top symptoms
db.consultations.aggregate([
  { $group: { _id: "$primarySymptom", count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: 10 }
])

// Get average consultation duration
db.consultations.aggregate([
  { $group: { _id: null, avgDuration: { $avg: "$duration" } } }
])
```

## Troubleshooting

### "MongoDB Connection Failed"
**Solution 1:** Check if MongoDB is running
```bash
# Windows
tasklist | findstr mongod

# macOS/Linux
pgrep -a mongod
```

**Solution 2:** Verify connection string
```env
# Check .env file for correct URI
MONGODB_URI=mongodb://localhost:27017/medicalchatbot
```

**Solution 3:** Check firewall/network
```bash
# Test connection
mongosh "mongodb://localhost:27017/medicalchatbot"
```

### "Database is in read-only mode"
- Check MongoDB user permissions
- Ensure sufficient disk space
- Verify user has write permissions to /data/db

### Messages Not Saving
- Check DB_ENABLED=true in .env
- Verify MongoDB is running
- Check backend logs for database errors
- Messages will still work even if saving fails

### Slow Queries
- Ensure indexes are created (automatic on startup)
- Check MongoDB disk I/O
- Monitor with MongoDB Atlas dashboard
- Consider adding more resources

## Performance Tips

1. **Use MongoDB Atlas** for production (managed, scalable)
2. **Enable indexes** on frequently queried fields (automatic)
3. **Archive old consultations** to optimize queries
4. **Monitor metrics** via MongoDB Compass
5. **Use connection pooling** (configured automatically)

## Next Steps

1. ✅ MongoDB is now integrated
2. 📊 Start collecting consultation data
3. 📈 Monitor analytics on `/api/chat/info`
4. 🔒 Add user authentication with JWT
5. ☁️ Deploy to production with MongoDB Atlas

## File Structure
```
backend/
├── config/
│   └── database.js          # MongoDB connection setup
├── models/
│   ├── User.js              # User schema
│   ├── Consultation.js      # Consultation schema
│   ├── ChatMessage.js       # Message schema
│   └── Analytics.js         # Analytics schema
├── services/
│   └── databaseService.js   # Database operations
└── .env                     # Configuration
```

## Support

For MongoDB issues:
- Check [MongoDB Docs](https://docs.mongodb.com)
- Review [Mongoose Docs](https://mongoosejs.com)
- Check server logs: `npm run dev 2>&1 | grep -i mongo`
