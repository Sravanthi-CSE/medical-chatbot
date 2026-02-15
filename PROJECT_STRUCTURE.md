# Medical Chatbot - Project Structure

## Overall Architecture
```
📦 Medical Chatbot Application
├── Frontend (React + Vite)      → Port 5173
├── Backend (Express + Node.js)  → Port 5000
└── Database (MongoDB)           → Port 27017
```

---

## 📁 Frontend Structure (`src/`)

### Entry Points
- `main.tsx` - React application entry point
- `App.tsx` - Root component with routing
- `index.html` - HTML template

### Core Directories

#### `components/` - Reusable UI Components
- `Navbar.jsx` - Header with WiFi status indicator
- `Sidebar.jsx` - Navigation sidebar
- `ChatBubble.jsx` - Message display component
- `ChatInput.jsx` - Message input field
- `TypingIndicator.jsx` - Animated typing indicator
- `SmartSuggestions.jsx` - Suggestion pills
- `DashboardLayout.jsx` - Layout wrapper

#### `pages/` - Page Components (Routes)
- `ChatbotPage.jsx` - Main chat interface
- `AnalyticsDashboard.jsx` - Statistics & analytics
- `HistoryPage.jsx` - Past conversations
- `ProfilePage.jsx` - User profile
- `Login.jsx` - Login form
- `Signup.jsx` - Registration form

#### `services/` - Business Logic & API Communication
- `apiService.js` - Backend API calls
- `authService.js` - Authentication logic
- `consultationEngine.js` - Consultation management
- `medicalLogic.js` - Medical symptom database
- `reportService.js` - Report generation
- `responseBuilder.js` - Response formatting
- `sessionManager.js` - Session handling
- `triageAssistant.js` - Medical triage logic
- `errorHandler.js` - Error processing

#### `context/` - React Context API
- `AuthContext.jsx` - Authentication state
- `ThemeContext.jsx` - Theme (dark/light mode)

#### `hooks/` - Custom React Hooks
- `useAuth.js` - Authentication hook

### Configuration Files
- `tailwind.config.js` - Tailwind CSS configuration
- `vite.config.ts` - Vite build configuration
- `tsconfig.json` - TypeScript configuration
- `postcss.config.js` - PostCSS configuration
- `eslint.config.js` - Linting rules
- `.gitignore` - Git ignore rules
- `index.css` - Global styles
- `vite-env.d.ts` - Vite type definitions

---

## 📁 Backend Structure (`backend/`)

### Entry Point
- `server.js` - Express server initialization and startup

### Core Directories

#### `config/` - Configuration
- `database.js` - MongoDB connection management
  - `connectDB()` - Async connection with retry logic
  - `checkDBHealth()` - Database health check
  - Connection pooling & auto-reconnect

#### `models/` - Mongoose Database Schemas
- `User.js` - User account schema (email, password, profile)
- `Consultation.js` - Medical consultation session
- `ChatMessage.js` - Individual message persistence
- `Analytics.js` - System analytics aggregation

#### `controllers/` - Route Handlers & Business Logic
- `chatController.js` - Main chat handler
  - `handleChat()` - Process user messages
  - `healthCheck()` - Server health status
  - `getChatbotInfo()` - System capabilities
  - `handleBatchChat()` - Batch message processing

#### `routes/` - API Endpoint Definitions
- `chat.js` - Chat endpoint routing
  - `POST /api/chat` - Send medical query
  - `GET /api/chat/health` - Server health
  - `POST /api/chat/batch` - Batch process
  - `GET /api/chat/info` - System info

#### `services/` - Reusable Business Logic
- `databaseService.js` - Database CRUD operations
  - `getOrCreateUser()` - User management
  - `createConsultation()` - Consultation creation
  - `saveChatMessage()` - Message persistence
  - `getChatHistory()` - Retrieve conversations
  - `updateConsultationAnalysis()` - Store analysis
  - `getAnalyticsData()` - Aggregate statistics

- `medicalService.js` - Medical AI logic
  - Symptom analysis
  - Severity detection
  - Medication suggestions
  - Warning sign identification

#### `middleware/` - Express Middleware
- `errorHandler.js` - Error handling
  - `errorHandler()` - Centralized error handler
  - `asyncHandler()` - Promise rejection wrapper
  - `notFoundHandler()` - 404 handler
  - `AppError` class - Custom error type

#### `utils/` - Utility Functions
- `validation.js` - Input validation
  - `validateMessage()` - Message validation
  - `sanitizeInput()` - XSS prevention
  - `validateChatRequest()` - Request validation
  - `validateMedicalQuery()` - Medical query check

### Configuration & Environment
- `.env` - Local environment variables (gitignored)
- `.env.example` - Environment template
- `package.json` - Dependencies and scripts
- `README.md` - Backend documentation
- `docs-backend.md` - Backend quickstart
- `docs-mongodb.md` - MongoDB setup guide

---

## 📁 Documentation (`docs/`)

- `DEPLOYMENT.md` - Deployment guide & hosting instructions
- `QUICKSTART.md` - Quick start guide for development

---

## Root Level Configuration Files

- `package.json` - Frontend dependencies
- `.env.example` - Frontend environment template
- `vite.config.ts` - Vite configuration
- `tailwind.config.js` - Tailwind CSS
- `tsconfig.json` - TypeScript settings
- `postcss.config.js` - PostCSS settings
- `eslint.config.js` - Linting configuration
- `netlify.toml` - Netlify deployment config
- `vercel.json` - Vercel deployment config
- `index.html` - HTML template
- `README.md` - Main project documentation

---

## 🗑️ Cleanup Summary

### Removed Files & Folders
✅ `src/scripts/` - Test/debug scripts (7 files)
  - comprehensive_test.mjs
  - debug_fever.mjs
  - dev_walkthrough.mjs
  - test_backpain_fix.mjs
  - test_no_repeat.mjs
  - test_triage_protocol.mjs
  - unit_tests.mjs

✅ `src/assets/` - Empty directory

✅ `dist/` - Build output (regeneratable)

✅ `FEATURES.md` - Redundant documentation

✅ `PROJECT_COMPLETE.md` - Outdated file

### Organized Files
✅ Moved `QUICKSTART.md` → `docs/QUICKSTART.md`
✅ Moved `DEPLOYMENT.md` → `docs/DEPLOYMENT.md`
✅ Renamed backend docs for clarity:
  - `QUICKSTART.md` → `docs-backend.md`
  - `MONGODB_SETUP.md` → `docs-mongodb.md`

---

## Development Workflow

### Start All Services
```bash
# Terminal 1: Backend
cd backend
npm run dev          # Starts on port 5000

# Terminal 2: Frontend
npm run dev          # Starts on port 5173

# MongoDB (Windows Service)
# Already running on port 27017
```

### Access Application
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- MongoDB: localhost:27017

---

## File Organization Best Practices Applied

✅ Separated frontend (`src/`) and backend (`backend/`)
✅ Organized by feature type (components, pages, services)
✅ Config files in dedicated `config/` directory
✅ Database models in dedicated `models/` directory
✅ Utility functions in dedicated `utils/` directory
✅ Centralized documentation in `docs/` folder
✅ Environment configuration templates (`.env.example`)
✅ Removed test/debug artifacts
✅ Removed build output (auto-generated)
✅ Removed redundant documentation

---

## Statistics

**Frontend:**
- 6 Components
- 6 Page components  
- 8 Services
- 2 Context providers
- 1 Custom hook

**Backend:**
- 1 Server entry point
- 4 Database models
- 1 Controller (expansible)
- 1 Route module
- 2 Services
- 1 Error handling system
- 1 Validation utility

**Documentation:**
- 2 Root docs (README, used for deployment/quickstart)
- 4 Detailed guides (backend, MongoDB, deployment, quickstart)

---

**Status:** ✅ Project organized and cleaned. Ready for development and deployment.
