# 🚀 Quick Start Commands

## Start Development Environment

### Method 1: Manual Start (Recommended)

**Terminal 1 - Backend:**
```bash
cd server
node server.js
```
Should show: `Server running on port 5000`

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```
Should show: `Local: http://localhost:3000/`

### Method 2: Using Helper Script

**Backend only:**
```bash
cd server
./start-server.bat
```

---

## Common Issues & Quick Fixes

### ❌ Error: `EADDRINUSE: address already in use :::5000`

**Fix:**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /F /PID <PID>

# Restart server
cd server
node server.js
```

---

### ❌ Error: `Missing or insufficient permissions` (Firestore)

**Fix:** You need to set up Firestore database

1. Go to: https://console.firebase.google.com/u/0/project/adaptive-learning-d4590/firestore
2. Click **"Create database"**
3. Select **"Start in test mode"** → **Enable**
4. Go to **"Rules"** tab → Paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      match /assessments/{assessmentId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /modules/{moduleId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

5. Click **"Publish"**

---

### ❌ API Endpoints Return 500 Error

**Possible Causes:**
1. **Backend not running** → Start server (see commands above)
2. **OpenAI API key issue** → Check `server/.env` has valid key
3. **Firestore not configured** → Follow Firestore setup above

**Check Backend Logs:**
Look at the terminal where backend is running for error details

---

### ❌ Frontend Can't Connect to Backend

**Fix:**
```bash
# Verify backend is running
curl http://localhost:5000/api/health

# Should return: {"status":"Server is running"}
```

If not working:
1. Check backend terminal for errors
2. Restart backend server
3. Check `client/vite.config.js` has correct proxy settings

---

## Verify Everything is Working

### 1. Check Backend Health
```powershell
# PowerShell
Invoke-WebRequest http://localhost:5000/api/health
```

Should return: `{"status":"Server is running"}`

### 2. Check Ports
```powershell
netstat -ano | findstr :3000
netstat -ano | findstr :5000
```

Should see both ports LISTENING

### 3. Check Environment Variables

**Backend (server/.env):**
- ✅ `PORT=5000`
- ✅ `OPENAI_API_KEY=sk-proj-...`
- ✅ `FIREBASE_PROJECT_ID=adaptive-learning-d4590`
- ✅ `FIREBASE_CLIENT_EMAIL=...@....iam.gserviceaccount.com`
- ✅ `FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."`

**Frontend (client/.env):**
- ✅ `VITE_FIREBASE_API_KEY=...`
- ✅ `VITE_FIREBASE_AUTH_DOMAIN=...`
- ✅ `VITE_FIREBASE_PROJECT_ID=adaptive-learning-d4590`

---

## Production Deployment Checklist

- [ ] Change Firestore rules from test mode to production
- [ ] Add domain to Firebase authorized domains
- [ ] Set up proper environment variables on hosting
- [ ] Enable rate limiting on API endpoints
- [ ] Set up monitoring and logging
- [ ] Configure CORS for production domain
- [ ] Remove console.log statements
- [ ] Build optimized frontend: `npm run build`

---

## Useful Commands

```bash
# Kill all Node processes (if needed)
taskkill /F /IM node.exe

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Update all dependencies
npm update

# Check for security vulnerabilities
npm audit
npm audit fix
```

---

## Support Files

- [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Complete setup instructions
- [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) - Detailed Firestore configuration
- [README.md](./README.md) - Full project documentation
- [PROJECT_COMPLETION.md](./PROJECT_COMPLETION.md) - Feature list

---

**Your backend server is currently running on port 5000! ✅**

Next: Open http://localhost:3000 in your browser and set up Firestore database.
