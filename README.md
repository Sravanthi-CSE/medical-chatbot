# 🏥 MedCare AI - Professional AI Health Assistant

A production-level Medical AI Chatbot web application built with **React + Vite + Tailwind CSS** for professional healthcare consultation and symptom analysis.

## ✨ Features

### 🔐 Authentication System
- **Secure Login & Signup** with form validation
- **Email verification** and password strength checking
- **LocalStorage-based authentication** for user persistence
- **Professional hospital-style UI** design
- **Any email supported** - Create accounts with any email address

### 💬 Medical Chatbot Interface
- **Real-time chat interface** with smooth animations
- **AI-powered symptom analysis** with 20+ symptoms support
- **AI fallback system** for unsupported symptoms
- **Typing indicators** for realistic bot interaction
- **Chat history storage** in localStorage
- **Scrollable message history** with automatic scroll to latest message

### 📋 Structured Medical Responses
Each bot response includes:
- **Possible Causes**: 8+ likely medical conditions
- **Suggestions**: 7+ evidence-based recommendations
- **OTC Medicines**: 4+ medication suggestions with dosages
- **Warning Signs**: 5+ emergency indicators
- **Follow-up Questions**: 5+ clarification queries

### 📊 Analytics Dashboard
- **Real-time statistics** on chat frequency and engagement
- **Top 5 symptoms tracking** with frequency charts
- **User engagement metrics** with visual progress bars
- **Consultation history** with timestamps
- **Download analytics reports** as JSON files
- **Date range filtering** (Day, Week, Month, All)

### 🌙 Dark Mode Support
- **Theme toggle button** in navbar (Moon/Sun icon)
- **Automatic theme detection** from system preferences
- **Persistent theme preference** in localStorage
- **All components dark-mode optimized**
- **Smooth transitions** between light and dark modes
- **Accessibility-first design** for eye comfort

### 🚨 Error Handling & Validation
- **Email format validation** with regex patterns
- **Password strength checker** with requirements display
- **Symptom input validation** with helpful error messages
- **Custom error types** for different failure scenarios
- **User-friendly error messages** for better UX
- **Error recovery logic** with retry capabilities

### 📜 Chat History Page
- View previous medical consultations
- Copy chat transcripts to clipboard
- Delete old chat sessions
- Search and filter functionality
- Message count display per session

### 👤 Patient Profile Page
- Manage health information (blood type, age, height, weight)
- Contact information management
- Medical history and allergies
- Medication tracking
- Save profile updates

### 🎨 Beautiful Professional UI
- **Gradient backgrounds** with hospital theme colors
- **Smooth animations** and transitions
- **Hospital-style color scheme** (blue, white, teal)
- **Lucide React icons** for professional appearance
- **Shadow effects and depth** for modern design
- **Mobile responsive layouts**
- **Dark mode variants** for all components

### 🌐 Deployment Ready
- **Vercel configuration** with environment variables
- **Netlify configuration** with security headers and caching
- **Environment variables support** for feature flags
- **Production build optimization** with no breaking changes
- **Automatic HTTPS** and SSL certificates
- **CI/CD pipeline ready** for continuous deployment

## 🗂️ Project Structure

```
src/
├── components/
│   ├── Navbar.jsx              # Top navigation bar
│   ├── Sidebar.jsx             # Left side menu navigation
│   ├── ChatBubble.jsx          # Chat message bubbles
│   ├── ChatInput.jsx           # Message input form
│   ├── DashboardLayout.jsx     # Main layout wrapper
│   └── TypingIndicator.jsx     # Bot typing animation
├── pages/
│   ├── Login.jsx               # Login page
│   ├── Signup.jsx              # User registration page
│   ├── ChatbotPage.jsx         # Main chatbot interface
│   ├── HistoryPage.jsx         # Chat history viewer
│   └── ProfilePage.jsx         # Patient profile management
├── services/
│   ├── authService.js          # Authentication logic
│   ├── medicalLogic.js         # Medical AI responses
│   └── initService.js          # App initialization
├── assets/                     # Images and static files
├── App.tsx                     # Main routing component
├── main.tsx                    # Entry point
└── index.css                   # Tailwind + custom styles
```

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v16 or higher)
- **npm** (v7 or higher)

### Installation

1. **Clone or download the project:**
   ```bash
   cd "c:\Sravanthi Projects\medicalchatbot\project"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   - Navigate to `http://localhost:5173`
   - The app will automatically reload on code changes

### Demo Credentials

Login with these credentials to test the application:

```
Email: demo@medcare.com
Password: demo123
```

Or create your own account using the Signup page.

## 📱 Supported Symptoms

The medical AI can analyze and provide consultation for **20+ conditions**:

**Common Symptoms:**
- Fever, Cough, Headache, Stomach Pain, Cold
- Vomiting/Nausea, Body Ache, Diarrhea

**Additional Symptoms:**
- Sore Throat, Fatigue, Insomnia, Rash
- Dizziness, Joint Pain, Anxiety
- Nosebleed, Low Back Pain

**Special Cases:**
- Regular Checkup / General Health Information

**Unsupported Symptoms:**
- If you describe a symptom not in our database, our **AI fallback system** provides:
  - Generic medical guidance
  - General recommendations
  - When to see a doctor
  - Emergency warning signs

Simply describe your symptoms to get instant medical guidance!

## 🏗️ Build for Production

### Create an optimized build:
```bash
npm run build
```

### Preview the production build:
```bash
npm run preview
```

### Environment Setup for Production

1. Create `.env.local` file:
   ```bash
   cp .env.example .env.local
   ```

2. Update variables for production:
   ```env
   VITE_APP_VERSION=1.0.0
   VITE_API_URL=https://your-api.com
   VITE_ENABLE_ANALYTICS=true
   ```

## 🛠️ Technology Stack

### Frontend
- **React 18.3** - UI framework
- **React Router v6** - Client-side routing
- **Vite 5.4** - Build tool for fast development

### Styling
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Lucide React** - Icon library
- **Custom animations** - Smooth transitions

### Storage
- **LocalStorage API** - Data persistence

### Development
- **TypeScript 5.5** - Type safety
- **ESLint** - Code quality
- **PostCSS & Autoprefixer** - CSS processing

## 📚 Documentation

### Authentication Flow
1. User visits the app and is redirected to login
2. User can login with existing account or signup
3. Credentials are stored in localStorage
4. Protected routes check authentication status
5. User can logout to clear session

### Medical Logic
- Symptoms are detected using keyword matching
- Each symptom triggers a predefined response structure
- Responses are formatted for readability
- Follow-up questions guide patient to provide more info

### Data Persistence
- **User data**: Stored in localStorage (users array)
- **Chat history**: Persisted after each message
- **Current user**: Maintained after login
- **Initialization**: Demo accounts created on first load

## ⚠️ Important Disclaimer

**This application is for educational purposes only.**

This AI Health Assistant:
- ❌ Is NOT a substitute for professional medical advice
- ❌ Cannot diagnose official medical conditions
- ❌ Should not be used in medical emergencies
- ✅ Provides general health information only
- ✅ Can help understand common symptoms
- ✅ Recommends when to see a doctor

**For serious symptoms or medical emergencies, always consult a qualified healthcare professional or call emergency services.**

## 🔒 Security Notes

Current implementation uses:
- LocalStorage for data persistence (suitable for demo/education)
- Plain text passwords (use bcrypt in production)
- Client-side validation only (add server-side validation)

**For production deployment:**
- Use a backend authentication system (Node.js, Python, etc.)
- Implement proper password hashing (bcrypt)
- Add HTTPS/SSL encryption
- Use secure session management
- Implement proper data validation and sanitization

## 🎯 Features for Extension

- Email verification system
- Multi-language support
- Video consultation booking
- Pharmacy integration
- Medical records management
- Insurance verification
- Real-time AI responses from API
- Doctor appointment scheduling
- Lab report analysis
- Prescription management

## � Deployment Guides

### Deploy to Vercel

```bash
npm install -g vercel
vercel login
vercel
```

Visit [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed Vercel setup instructions.

### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

Visit [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed Netlify setup instructions.

## 📞 Support & Feedback

For issues or improvements, please refer to the code comments and documentation within each file.

**For comprehensive deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)**

## 📄 License

This project is designed for educational and demonstration purposes as part of an AI Lab submission.

---

## 🚀 Quick Troubleshooting

### App won't start
```bash
# Clear node modules and reinstall
rm -r node_modules
npm install
npm run dev
```

### Port 5173 already in use
```bash
# Vite will automatically use the next available port
npm run dev
```

### Styles not applying
```bash
# Rebuild Tailwind CSS
npm run build
```

### localStorage not working
- Ensure you're not in private/incognito mode
- Clear browser cookies and try again
- Check browser storage settings

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [React Router](https://reactrouter.com)

---

**Made with ❤️ for Medical AI Lab**

**Version**: 1.0.0  
**Last Updated**: February 2026
