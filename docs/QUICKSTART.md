# 🚀 MedCare AI - Quick Start Guide

## Installation & Running (5 minutes)

### Step 1: Navigate to Project Directory
```bash
cd "c:\Sravanthi Projects\medicalchatbot\project"
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start Development Server
```bash
npm run dev
```

### Step 4: Open in Browser
- Navigate to: **http://localhost:5173**
- The app will auto-reload on code changes

---

## 🔑 Demo Credentials

Use these to test the application:

| Field    | Value             |
|----------|-------------------|
| Email    | demo@medcare.com  |
| Password | demo123           |

---

## 📱 First Time User Flow

### 1. **Login Page** (http://localhost:5173/login)
   - Enter demo email and password
   - Or create a new account with Signup button
   - Click Login

### 2. **Chatbot Page** (Main Dashboard)
   - Welcome greeting from AI Assistant
   - Type your symptom in the input field
   - Examples of what to type:
     - "I have fever and headache"
     - "Stomach pain"
     - "Severe cough"
     - "Cold symptoms"

### 3. **Bot Response**
   - Bot provides structured medical info
   - Shows: Causes, Suggestions, OTC Meds
   - Includes warning signs
   - Asks follow-up questions

### 4. **Other Features**
   - **Sidebar**: Navigate to Chat History or Profile
   - **Navbar**: See your user info and logout
   - **History**: View previous conversations
   - **Profile**: Manage health information

---

## 🎨 Testing the UI

### Available Screens:
1. **Login** - Beautiful gradient auth page
2. **Signup** - Account creation form
3. **Chatbot** - Main AI chat interface
4. **History** - Previous chats display
5. **Profile** - Personal health info
6. **Navbar** - Top navigation
7. **Sidebar** - Side menu (with mobile toggle)

### Test Symptoms (Try These):
```
- "I have fever"
- "Cough for 3 days"
- "Stomach pain and vomiting"
- "Severe headache"
- "Cold with body ache"
- "I'm feeling dizzy and nauseous"
```

---

## 🛠️ Available Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Type check (TypeScript)
npm run typecheck
```

---

## 📁 Key Files for Development

### To Modify UI:
- Components: `src/components/*.jsx`
- Global styles: `src/index.css`
- Tailwind config: `tailwind.config.js`

### To Add Medical Symptoms:
- Edit: `src/services/medicalLogic.js`
- Add entries to `medicalDatabase` object

### To Change Routes:
- Edit: `src/App.tsx`
- Update footer, add new pages in `src/pages/`

### To Modify Auth:
- Edit: `src/services/authService.js`
- Change validation rules, user storage

---

## 🎯 Customization Ideas

### Add More Symptoms:
```javascript
// In src/services/medicalLogic.js
chestpain: {
  title: "Chest Pain",
  possibleCauses: [...],
  suggestions: [...],
  // ... more fields
}
```

### Change Brand Colors:
```javascript
// In tailwind.config.js
colors: {
  primary: '#YOUR_COLOR',
  secondary: '#YOUR_COLOR'
}
```

### Add New Pages:
1. Create `src/pages/NewPage.jsx`
2. Add route in `src/App.tsx`
3. Add menu item in `src/components/Sidebar.jsx`

---

## 🐛 Troubleshooting

### Port Already in Use?
```bash
# Vite will automatically use next available port
# Check terminal for the actual URL
```

### Styles Not Loading?
```bash
# Clear browser cache
# Or manually rebuild
npm run build
```

### Can't Login?
- Email must be valid format (email@example.com)
- Password must be at least 6 characters
- Check browser console for errors (F12)

### App Not Starting?
```bash
# Clear and reinstall
rm -r node_modules
npm install
npm run dev
```

---

## 📊 Project Statistics

| Metric | Count |
|--------|-------|
| Components | 6 |
| Pages | 5 |
| Services | 3 |
| Routes | 5 |
| Symptoms in DB | 8 |
| Lines of Code | 2000+ |
| CSS Rules | 150+ |

---

## ✨ Features Checklist

- ✅ Authentication (Login/Signup)
- ✅ AI Chatbot with medical responses
- ✅ Chat history management
- ✅ User profile page
- ✅ Responsive mobile design
- ✅ Professional UI design
- ✅ Typing animations
- ✅ Message persistence
- ✅ Protected routes
- ✅ Disclaimer messages
- ✅ Clear chat functionality
- ✅ Copy chat to clipboard

---

## 📚 Documentation Files

- **README.md** - Full project documentation
- **FEATURES.md** - Detailed feature breakdown
- **QUICKSTART.md** - This file
- **Code comments** - Throughout the codebase

---

## 🎓 Learning Resources

### Inside the Project:
- `/src/components/` - Study React component patterns
- `/src/services/` - Learn about services architecture
- `/src/pages/` - See full page implementations
- `index.css` - Explore Tailwind CSS usage

### External:
- [React Docs](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite Docs](https://vitejs.dev)
- [Lucide Icons](https://lucide.dev)

---

## 🚀 Next Steps

1. **Try the app** - Use demo account
2. **Explore code** - Read through the structure
3. **Test symptoms** - Try different inputs
4. **Customize** - Add your own features
5. **Deploy** - Build and host on web server

---

## 📞 Project Info

- **Type**: Educational AI Chatbot
- **Stack**: React 18 + Vite + Tailwind CSS
- **Purpose**: AI Lab Submission
- **Status**: Production Ready ✅
- **Last Updated**: February 2026

---

## ⚠️ Important Reminder

**This application provides EDUCATIONAL information only.**

**NOT a real medical diagnosis tool.**

**Always consult actual healthcare professionals for medical concerns.**

---

Happy coding! 🎉

**Need help?** Check the code comments and README files for detailed explanations.
