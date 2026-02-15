# 🚀 Backend Quick Start Guide

Get the Medical Chatbot backend running in 3 minutes!

## ⚡ 3-Minute Setup

### Step 1: Navigate to backend folder
```bash
cd backend
```

### Step 2: Install dependencies
```bash
npm install
```

### Step 3: Start the server
```bash
npm run dev
```

**Done!** 🎉 Server is running at `http://localhost:5000`

---

## 🧪 Test It Immediately

### Option 1: Using cURL (Terminal)
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "I have fever"}'
```

### Option 2: Using Postman
1. Open Postman
2. Create POST request to: `http://localhost:5000/api/chat`
3. Set header: `Content-Type: application/json`
4. Body (raw): `{"message": "I have fever"}`
5. Send!

### Option 3: Using PowerShell
```powershell
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/chat" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"message": "I have fever"}' | ConvertFrom-Json
$response.data.reply
```

---

## 📡 Available Routes

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/` | API info |
| GET | `/health` | Server status |
| POST | `/api/chat` | Send message, get response |
| GET | `/api/chat/health` | Chat service status |
| GET | `/api/chat/info` | Chatbot capabilities |
| POST | `/api/chat/batch` | Send multiple messages |

---

## ⚙️ Configuration

### Default Settings (no config needed)
- Port: 5000
- Environment: development
- CORS: localhost:5173

### Customize .env
```env
PORT=5001              # Change port
NODE_ENV=production    # Change environment
CORS_ORIGIN=your-url   # Change CORS
```

---

## 🔄 Connect Frontend to Backend

In your React app:

```javascript
// Fetch response from backend
const response = await fetch('http://localhost:5000/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: 'I have fever' })
});

const data = await response.json();
console.log(data.data.reply); // Get chatbot response
```

---

## 📂 Project Structure

```
backend/
├── server.js                 # Main server
├── routes/chat.js            # Routes definition
├── controllers/chatController.js  # Business logic
├── services/medicalService.js    # AI logic
├── middleware/errorHandler.js    # Error handling
├── utils/validation.js           # Input validation
├── package.json              # Dependencies
├── .env                      # Configuration
└── README.md                 # Full documentation
```

---

## 🐛 Troubleshooting

### Port already in use
```bash
# Use different port
PORT=5001 npm run dev
```

### Module not found
```bash
# Reinstall dependencies
rm -r node_modules
npm install
```

### CORS errors in frontend
Update `.env`:
```env
CORS_ORIGIN=http://your-frontend-url
```

### "require is not defined"
This project uses ES modules. Make sure:
- Node.js version is 14+
- `"type": "module"` is in package.json ✓

---

## 📚 Next Steps

1. ✅ Backend running
2. ✅ Routes working
3. **→ Connect to frontend**
4. **→ Add authentication (optional)**
5. **→ Deploy to cloud**

---

## 🎯 Common Tasks

### Add a new API endpoint
1. Create controller in `controllers/`
2. Add route in `routes/chat.js`
3. Test with curl/Postman

### Integrate OpenAI
1. `npm install openai`
2. Set `OPENAI_API_KEY` in `.env`
3. Uncomment OpenAI in `services/medicalService.js`

### Deploy to production
```bash
# Vercel
npm install -g vercel
vercel

# Heroku
heroku create your-app
git push heroku main
```

---

## ✅ Requirements Check

- ✓ Express.js
- ✓ CORS enabled
- ✓ .env support
- ✓ Error handling
- ✓ Input validation
- ✓ MVC pattern
- ✓ ES modules
- ✓ Comments
- ✓ Production-ready

---

**Everything working?** 🎉 Move to connecting your frontend!

**Need help?** Check `README.md` for detailed documentation.

---

**Version:** 1.0.0  
**Status:** Ready to Go! ✓
