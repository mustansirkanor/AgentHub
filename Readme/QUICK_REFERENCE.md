# Quick Reference Card

## 🚀 Start Here (5 Minutes)

### Terminal 1: Backend
```bash
cd backend
npm install  # Only first time
npm run dev
```

### Terminal 2: Frontend  
```bash
cd frontend
npm run dev
```

### Open Browser
```
http://localhost:5173
```

**Done!** Your app is running.

---

## 📁 Key Files

| Path | Purpose |
|------|---------|
| `backend/src/server.js` | Express app entry |
| `backend/.env` | Backend config |
| `frontend/.env` | Frontend config (API URL) |
| `frontend/src/services/api.js` | API client |
| `backend/src/routes/` | API endpoints |
| `backend/src/models/` | Database schemas |

---

## 🔗 Connection Points

```
Frontend: http://localhost:5173
    ↓
API Service → http://localhost:5000/api
    ↓
Backend: Express.js
    ↓
MongoDB: Database
```

---

## 🔐 Authentication

### Login/Register
- Endpoint: `POST /api/auth/register` or `POST /api/auth/login`
- Token: Stored in `localStorage`
- Header: `Authorization: Bearer {token}`

### Protected Routes
- Add `Authorization` header automatically
- Token expires: 7 days (configurable)

---

## 📊 API Endpoints Summary

```
Authentication:
  POST   /auth/register      - Create account
  POST   /auth/login         - Login
  GET    /auth/me            - Get current user
  POST   /auth/logout        - Logout

Agents:
  GET    /agents             - Get all agents
  GET    /agents/:id         - Get agent details
  POST   /agents             - Create agent
  PUT    /agents/:id         - Update agent
  DELETE /agents/:id         - Delete agent
  POST   /agents/:id/execute - Run agent

Users:
  GET    /users/:id          - Get profile
  PUT    /users/:id          - Update profile
  GET    /users/:id/agents   - Get user's agents
  DELETE /users/:id          - Delete account

Dashboard:
  GET    /dashboard/stats         - Statistics
  GET    /dashboard/recent-posts  - Blog posts
  GET    /dashboard/categories    - Category data
```

---

## 🧪 Test API Quickly

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"John",
    "email":"john@example.com",
    "password":"Pass123",
    "passwordConfirm":"Pass123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"john@example.com",
    "password":"Pass123"
  }'
```

Get token from response, then use:

### Protected Route
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🛠️ Common Commands

### Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Start Development
```bash
# Backend
npm run dev    # Port 5000

# Frontend
npm run dev    # Port 5173
```

### Build for Production
```bash
# Frontend only (backend is a server)
npm run build
```

---

## 🗂️ Project Structure

```
AI_agents/
├── backend/           ← Express.js server
│   ├── src/
│   │   ├── server.js
│   │   ├── models/   ← MongoDB schemas
│   │   ├── routes/   ← API endpoints
│   │   └── controllers/
│   └── package.json
│
├── frontend/          ← React + Vite
│   ├── src/
│   │   ├── services/ ← API integration
│   │   ├── pages/
│   │   ├── components/
│   │   └── context/
│   └── package.json
│
└── Documentation/
    ├── SETUP_GUIDE.md
    ├── API_REFERENCE.md
    └── GETTING_STARTED.md
```

---

## ⚙️ Configuration

### Backend `.env`
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-agents
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK_DATA=false
```

---

## 🐛 Common Issues & Fixes

| Problem | Fix |
|---------|-----|
| Backend won't start | Check MongoDB running: `mongod` |
| Can't connect API | Check VITE_API_URL in `.env` |
| CORS error | Check FRONTEND_URL in backend `.env` |
| Login fails | Clear localStorage: `localStorage.clear()` |
| Port already used | Kill process: `lsof -i :5000` then `kill -9 PID` |

---

## 📚 Documentation

| Document | Content |
|----------|---------|
| `SETUP_GUIDE.md` | Complete setup instructions |
| `API_REFERENCE.md` | All endpoints documented |
| `GETTING_STARTED.md` | Step-by-step guide |
| `FRONTEND_BACKEND_CONNECTION.md` | Integration details |
| `PROJECT_STRUCTURE.md` | File organization |

---

## ✅ Verification Steps

```
[ ] Backend starts on port 5000
[ ] Frontend starts on port 5173
[ ] Can register new user
[ ] Can login with email/password
[ ] Can view agents list
[ ] Can create new agent
[ ] Can view user profile
[ ] Dashboard shows data
[ ] No CORS errors
[ ] No auth errors
```

---

## 🎯 Key Features

✅ User Authentication (Register/Login)  
✅ Agent CRUD Operations  
✅ Agent Execution Tracking  
✅ User Profiles  
✅ Dashboard Statistics  
✅ Secure Password Hashing  
✅ JWT Token Authentication  
✅ MongoDB Database  
✅ CORS Protection  
✅ Error Handling  

---

## 📝 Useful Links

- **MongoDB**: https://www.mongodb.com/
- **Express.js**: https://expressjs.com/
- **React**: https://react.dev/
- **Vite**: https://vitejs.dev/
- **JWT**: https://jwt.io/

---

## 🎓 Learning Path

1. **Understand Architecture**
   - Read PROJECT_STRUCTURE.md
   - Review connection flow

2. **Setup Locally**
   - Follow SETUP_GUIDE.md
   - Verify everything works

3. **Test Endpoints**
   - Use API_REFERENCE.md
   - Test with curl/Postman

4. **Modify Features**
   - Update backend routes
   - Update frontend services
   - Test changes

5. **Deploy**
   - Setup production database
   - Update environment variables
   - Deploy frontend and backend

---

## 💬 Getting Help

1. **Read Documentation** - Start with SETUP_GUIDE.md
2. **Check Logs** - Backend terminal, Browser console
3. **Test API** - Use curl/Postman with API_REFERENCE.md
4. **Search Errors** - Google specific error messages
5. **Review Code** - Check examples in existing files

---

## 🚀 Ready to Deploy?

### Frontend (Vercel)
```bash
npm run build
# Deploy 'dist' folder
```

### Backend (Heroku/Railway)
```bash
# Update .env with production database
# Push to git
# Deploy
```

### Database (MongoDB Atlas)
```
Use cloud MongoDB instead of local
Update MONGODB_URI in backend .env
```

---

## 📊 Success Checklist

When everything is working:
- ✅ Can create user account
- ✅ Can login and get token
- ✅ Can create agents
- ✅ Can view dashboard
- ✅ All API calls use backend
- ✅ No errors in console
- ✅ Data stored in MongoDB

**Congratulations! Your platform is ready!** 🎉

---

*For detailed information, see the full documentation files*
