# Integration Checklist & Getting Started

## ✅ What's Been Completed

### Backend Setup ✓
- [x] Complete Node.js/Express backend structure
- [x] MongoDB models (User, Agent, BlogPost, Subscription)
- [x] Authentication system (JWT + bcryptjs)
- [x] API routes and controllers
- [x] Middleware (auth, error handling)
- [x] Environment configuration
- [x] package.json with all dependencies

### Frontend Updates ✓
- [x] Updated API service to use real backend URL
- [x] Removed mock data from auth and agent services
- [x] Updated authentication service
- [x] Updated AuthContext for real backend
- [x] Updated user and dashboard services
- [x] Created .env file for frontend
- [x] Configured CORS and API endpoints

### Documentation ✓
- [x] SETUP_GUIDE.md - Complete setup instructions
- [x] API_REFERENCE.md - All endpoints documented
- [x] FRONTEND_BACKEND_CONNECTION.md - Integration guide
- [x] PROJECT_STRUCTURE.md - File structure overview

---

## 🚀 Getting Started (Next Steps)

### Step 1: Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

### Step 2: Setup MongoDB

**Option A: Local MongoDB**
```bash
# Download and install from: https://www.mongodb.com/try/download/community
# Start MongoDB:
# On Windows: mongod
# On Mac: brew services start mongodb-community
# On Linux: sudo systemctl start mongod
```

**Option B: MongoDB Atlas (Cloud - Recommended)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a free cluster
4. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/ai-agents`
5. Update backend `.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-agents
   ```

### Step 3: Configure Environment Variables

**Backend** - Edit `backend/.env`:
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-agents
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

**Frontend** - Already configured in `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_PYTHON_API_URL=http://localhost:8000
VITE_USE_MOCK_DATA=false
```

### Step 4: Start the Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Expected output:
```
Server running on port 5000
MongoDB Connected: localhost
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Expected output:
```
Local:   http://localhost:5173/
```

### Step 5: Test the Connection

**Option A: Using Browser**
1. Open http://localhost:5173 in browser
2. Try to register a new account
3. Check browser console for any errors

**Option B: Using curl**
```bash
# Test backend health
curl http://localhost:5000/api/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "Password123",
    "passwordConfirm": "Password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123"
  }'
```

---

## 📋 Verification Checklist

### Backend Health Check
- [ ] Backend starts without errors
- [ ] MongoDB connection successful
- [ ] `curl http://localhost:5000/api/health` returns success

### Authentication Flow
- [ ] Can register new user
- [ ] Can login with credentials
- [ ] Token is returned and stored
- [ ] Token is sent in Authorization header

### Agent Operations
- [ ] Can view all agents (no auth required)
- [ ] Can create new agent (requires auth)
- [ ] Can update own agents
- [ ] Can delete own agents
- [ ] Can execute agents

### User Operations
- [ ] Can view user profile
- [ ] Can update profile
- [ ] Can view dashboard stats

### Frontend Integration
- [ ] Frontend connects to backend without errors
- [ ] Auth pages work (login/register)
- [ ] Agents page loads data from backend
- [ ] Dashboard shows real data

---

## 🔍 Troubleshooting

### Backend Won't Start
```
Error: connect ECONNREFUSED 127.0.0.1:27017

Solution:
1. Make sure MongoDB is running
2. Check MONGODB_URI in .env
3. Try: mongo --version (if installed)
```

### Frontend Can't Connect
```
CORS Error / Network Error

Solution:
1. Make sure backend is running on port 5000
2. Check VITE_API_URL in frontend/.env
3. Check browser console Network tab
4. Clear browser cache and localStorage
```

### MongoDB Connection Error
```
Error: MongooseError: mongodb://localhost:27017/ai-agents

Solution:
1. Start MongoDB: mongod
2. Or use MongoDB Atlas cloud version
3. Update MONGODB_URI in .env with correct connection string
```

### JWT/Token Issues
```
Error: Not authorized to access this route

Solution:
1. Make sure token is stored in localStorage
2. Clear localStorage: localStorage.clear()
3. Login again to get new token
4. Check JWT_SECRET matches in .env
```

---

## 📊 Testing the API

### Using Postman

1. Download Postman: https://www.postman.com/downloads/
2. Create new collection "AI Agents API"
3. Add requests:

**Register Request**
```
POST http://localhost:5000/api/auth/register
Headers: Content-Type: application/json
Body: {
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "passwordConfirm": "Password123"
}
```

**Login Request**
```
POST http://localhost:5000/api/auth/login
Headers: Content-Type: application/json
Body: {
  "email": "john@example.com",
  "password": "Password123"
}
```

**Get Current User**
```
GET http://localhost:5000/api/auth/me
Headers: 
  Content-Type: application/json
  Authorization: Bearer <token_from_login>
```

---

## 🛠️ Common Commands

### Backend
```bash
npm install              # Install dependencies
npm run dev              # Start development server with hot reload
npm start                # Start production server
npm test                 # Run tests (if configured)
```

### Frontend
```bash
npm install              # Install dependencies
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run ESLint
```

### Git/Version Control
```bash
git init                 # Initialize git (if not done)
git add .               # Stage all changes
git commit -m "message" # Commit changes
git push                # Push to remote
```

---

## 📁 Project Structure Summary

```
AI_agents/
├── backend/              # Express.js + MongoDB
│   ├── src/
│   │   ├── models/       # Database schemas
│   │   ├── routes/       # API endpoints
│   │   ├── controllers/  # Business logic
│   │   ├── middleware/   # Custom middleware
│   │   └── server.js     # App entry
│   └── package.json
│
├── frontend/             # React + Vite
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API integration
│   │   ├── context/      # State management
│   │   └── App.jsx       # Main component
│   └── package.json
│
└── Documentation/
    ├── SETUP_GUIDE.md
    ├── API_REFERENCE.md
    ├── FRONTEND_BACKEND_CONNECTION.md
    └── PROJECT_STRUCTURE.md
```

---

## ✨ Next Features to Implement

1. **Blog Posts Management**
   - Create, edit, delete blog posts
   - Comment system
   - Category tags

2. **Subscription System**
   - Different pricing tiers
   - Payment integration (Stripe)
   - Usage tracking

3. **File Uploads**
   - Agent icon uploads
   - User avatar uploads
   - Document uploads

4. **Real AI Integration**
   - Connect to OpenAI API
   - Connect to other LLM providers
   - Execute real AI agents

5. **Advanced Features**
   - Agent versioning
   - Agent ratings/reviews
   - Usage analytics
   - Webhook support
   - Rate limiting

---

## 📚 Reference Documents

| Document | Purpose |
|----------|---------|
| SETUP_GUIDE.md | Complete setup instructions |
| API_REFERENCE.md | All API endpoints with examples |
| FRONTEND_BACKEND_CONNECTION.md | Integration guide and data flow |
| PROJECT_STRUCTURE.md | File structure and connection points |

---

## 💡 Tips for Development

1. **Use browser DevTools**
   - Network tab to see API requests/responses
   - Console for errors and logs
   - Storage tab to view localStorage

2. **Use backend logs**
   - Watch terminal where `npm run dev` runs
   - Add console.log() for debugging
   - Use error messages to identify issues

3. **Test endpoints first**
   - Use curl or Postman before updating frontend
   - Make sure backend works before debugging frontend

4. **Keep `.env` files secure**
   - Never commit `.env` to git
   - Use `.env.example` as template
   - Different secrets for dev and production

5. **Version your API**
   - Consider `/api/v1/` prefix for future compatibility
   - Document breaking changes

---

## 🎯 Success Criteria

Your integration is successful when:

✓ Backend starts and connects to MongoDB  
✓ Frontend starts and loads in browser  
✓ Can register a new user account  
✓ Can login with email/password  
✓ Can view list of agents from backend  
✓ Can create new agents  
✓ Dashboard displays real data  
✓ All API calls use real backend endpoints  
✓ No CORS or authentication errors  
✓ Data persists in MongoDB  

---

## 🚀 Ready to Deploy?

After local testing, you can deploy:

**Frontend:** Vercel, Netlify, GitHub Pages  
**Backend:** Heroku, Railway, AWS, DigitalOcean  
**Database:** MongoDB Atlas, AWS DocumentDB, Azure Cosmos DB  

Update environment variables in production:
```
VITE_API_URL=https://api.yourdomain.com/api
FRONTEND_URL=https://yourdomain.com
NODE_ENV=production
JWT_SECRET=strong-random-string
```

---

## 📞 Support

- Check the documentation files for detailed info
- Review error messages carefully
- Check browser console for frontend errors
- Check terminal for backend errors
- Verify environment variables are set correctly

Good luck! 🎉
