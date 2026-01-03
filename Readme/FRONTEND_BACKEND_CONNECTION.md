# Frontend-Backend Connection Guide

## Quick Start (5 minutes)

### Terminal 1 - Start Backend
```bash
cd backend
npm install
npm run dev
```
Expected output:
```
Server running on port 5000
MongoDB Connected: localhost
```

### Terminal 2 - Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Expected output:
```
Local:   http://localhost:5173/
```

### Terminal 3 - Test Connection
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{"success": true, "message": "Server is running"}
```

---

## Configuration Files

### Frontend `.env`
```
VITE_API_URL=http://localhost:5000/api
VITE_PYTHON_API_URL=http://localhost:8000
VITE_USE_MOCK_DATA=false
```

### Backend `.env`
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-agents
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

---

## API Service Architecture

### Frontend Services (src/services/)

1. **api.js** - Base HTTP client
   - Handles all API requests
   - Manages Authorization headers
   - Formats responses

2. **authService.js** - Authentication
   - register(name, email, password, passwordConfirm)
   - login(email, password)
   - getCurrentUser()
   - logout()

3. **agentService.js** - Agent operations
   - getAllAgents(filters)
   - getAgentById(id)
   - createAgent(data)
   - updateAgent(id, data)
   - deleteAgent(id)
   - executeAgent(id, data)

4. **userService.js** - User operations
   - getUserProfile(userId)
   - updateProfile(userId, data)
   - getDashboardStats()
   - getRecentPosts()
   - getCategoryData()

### Backend Architecture (src/)

```
models/          - MongoDB Schemas
  ├── User.js
  ├── Agent.js
  ├── BlogPost.js
  └── Subscription.js

controllers/     - Business Logic
  ├── authController.js
  ├── agentController.js
  ├── userController.js
  └── dashboardController.js

routes/          - API Endpoints
  ├── authRoutes.js
  ├── agentRoutes.js
  ├── userRoutes.js
  └── dashboardRoutes.js

middleware/      - Custom Middleware
  ├── auth.js (JWT protection)
  └── errorHandler.js

config/          - Configuration
  ├── database.js (MongoDB connection)
  └── env.js (Environment variables)

utils/           - Utilities
  └── validators.js
```

---

## Data Flow Example: User Registration

```
Frontend
  │
  ├─ User fills form
  │
  ├─ RegisterForm.jsx calls authService.register()
  │
  └─ authService.register()
      │
      ├─ apiService.post('/auth/register', data)
      │
      └─ HTTP POST to http://localhost:5000/api/auth/register

Backend
  │
  ├─ Express receives POST request
  │
  ├─ Routes to authController.register()
  │
  ├─ Validates input (name, email, password)
  │
  ├─ Hashes password with bcryptjs
  │
  ├─ Creates User in MongoDB
  │
  ├─ Generates JWT token
  │
  └─ Returns { success: true, token, user }

Frontend
  │
  ├─ Receives response
  │
  ├─ Stores token in localStorage
  │
  ├─ Sets user in AuthContext
  │
  └─ Redirects to dashboard
```

---

## Authentication Flow

### 1. Login
```
User enters email/password
        ↓
RegisterForm.jsx
        ↓
authService.login()
        ↓
POST /api/auth/login
        ↓
Backend validates credentials
        ↓
Returns { token, user }
        ↓
Frontend stores token in localStorage
        ↓
Set token in AuthContext
        ↓
Redirect to dashboard
```

### 2. Protected Requests
```
Frontend makes API request
        ↓
apiService.getAuthHeaders()
        ↓
Retrieves token from localStorage
        ↓
Adds Authorization header: "Bearer {token}"
        ↓
Backend middleware (auth.js)
        ↓
Verifies JWT token
        ↓
If valid: Allow request
If invalid: Return 401 Unauthorized
```

---

## Common Integration Tasks

### 1. Adding New API Endpoint

**Backend:**
```javascript
// src/routes/agentRoutes.js
router.get('/search', getAllAgents)

// src/controllers/agentController.js
export const getAllAgents = async (req, res) => {
  // Implementation
}
```

**Frontend:**
```javascript
// src/services/agentService.js
async searchAgents(query) {
  return apiService.get(`/agents/search?q=${query}`)
}

// In component
const results = await agentService.searchAgents('query')
```

### 2. Using Protected Endpoints

**Backend:**
```javascript
router.post('/agents', protect, createAgent)
```

**Frontend:**
```javascript
// Token is automatically added by apiService
await agentService.createAgent(data)
```

### 3. Handling Errors

**Frontend:**
```javascript
try {
  const result = await agentService.getAgentById(id)
} catch (error) {
  console.error('Error:', error.message)
  // Show error to user
}
```

**Backend:**
```javascript
if (!agent) {
  return res.status(404).json({
    success: false,
    message: 'Agent not found'
  })
}
```

---

## Environment-Specific Configurations

### Development
```
VITE_API_URL=http://localhost:5000/api
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-agents
JWT_SECRET=dev-secret-key
```

### Production
```
VITE_API_URL=https://api.yourdomain.com/api
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ai-agents
JWT_SECRET=generate-strong-secret
FRONTEND_URL=https://yourdomain.com
```

---

## Debugging Tips

### Check Backend
```bash
# Terminal
npm run dev
# Watch for console output and errors
```

### Check Frontend Network
```javascript
// Browser console
// Network tab shows all requests
// Console logs API responses
```

### Test API Endpoints
```bash
# Using curl or Postman
curl -X GET http://localhost:5000/api/health
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

### Common Issues

**CORS Error**
- Ensure FRONTEND_URL is correct in backend `.env`
- Restart backend after changing .env

**401 Unauthorized**
- Token may have expired (check JWT_EXPIRE)
- Token may not be sent in Authorization header
- Check localStorage for token

**Connection Refused**
- Backend not running (check port 5000)
- Frontend not running (check port 5173)
- Firewall blocking ports

---

## Next Steps

1. ✅ Backend setup complete
2. ✅ Frontend connected to backend
3. ⏭️ Test all endpoints
4. ⏭️ Implement missing features (blog posts, subscriptions)
5. ⏭️ Connect to real AI/LLM APIs
6. ⏭️ Add file upload functionality
7. ⏭️ Deploy to production

---

## Support Resources

- **Backend README**: `backend/README.md`
- **Frontend README**: `frontend/README.md`
- **Full Setup Guide**: `SETUP_GUIDE.md`
- **API Reference**: `API_REFERENCE.md`
- **This File**: `FRONTEND_BACKEND_CONNECTION.md`
