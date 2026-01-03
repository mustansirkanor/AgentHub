# Project Structure Overview

## Complete File Structure

```
AI_agents/
│
├── SETUP_GUIDE.md                    # Complete setup instructions
├── API_REFERENCE.md                  # API documentation with examples
├── FRONTEND_BACKEND_CONNECTION.md    # Integration guide
│
├── frontend/                         # React + Vite Frontend
│   ├── .env                         # Environment variables
│   ├── .gitignore
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── eslint.config.js
│   ├── index.html
│   ├── public/
│   └── src/
│       ├── main.jsx                 # Entry point
│       ├── App.jsx                  # Main app component
│       ├── index.css
│       │
│       ├── components/              # Reusable components
│       │   ├── agents/
│       │   │   ├── AgentCard.jsx
│       │   │   ├── AgentExecutor.jsx
│       │   │   ├── AgentGrid.jsx
│       │   │   ├── AgentSearch.jsx
│       │   │   └── PromptGuidelines.jsx
│       │   ├── auth/
│       │   │   ├── LoginForm.jsx
│       │   │   └── RegisterForm.jsx
│       │   ├── dashboard/
│       │   │   ├── BlogPostCard.jsx
│       │   │   ├── CategoryChart.jsx
│       │   │   ├── CounterAnimation.jsx
│       │   │   ├── NewsItem.jsx
│       │   │   └── StatCard.jsx
│       │   ├── layout/
│       │   │   ├── Footer.jsx
│       │   │   ├── Layout.jsx
│       │   │   └── Navbar.jsx
│       │   ├── subscription/
│       │   │   └── PricingCard.jsx
│       │   └── ui/                  # UI Components
│       │       ├── Badge.jsx
│       │       ├── Button.jsx
│       │       ├── Card.jsx
│       │       ├── Dropdown.jsx
│       │       ├── Input.jsx
│       │       ├── Modal.jsx
│       │       └── Spinner.jsx
│       │
│       ├── pages/                   # Page components
│       │   ├── Home.jsx
│       │   ├── Agents.jsx
│       │   ├── AgentDetail.jsx
│       │   ├── MyAgents.jsx
│       │   ├── UploadAgent.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Subscription.jsx
│       │   ├── Checkout.jsx
│       │   └── Settings.jsx
│       │
│       ├── services/               # API Services (CONNECTED TO BACKEND)
│       │   ├── api.js             # Base HTTP client
│       │   ├── authService.js     # Auth API calls
│       │   ├── agentService.js    # Agent API calls
│       │   ├── userService.js     # User/Dashboard API calls
│       │   └── mockData.js        # Fallback mock data
│       │
│       ├── context/               # React Context
│       │   └── AuthContext.jsx    # Auth state management
│       │
│       ├── hooks/                 # Custom hooks
│       │   ├── useAuth.js        # Auth hook
│       │   └── useAgents.js      # Agents hook
│       │
│       ├── utils/                 # Utilities
│       │   ├── constants.js      # App constants
│       │   └── helpers.js        # Helper functions
│       │
│       ├── assets/               # Static assets
│       │   ├── icons/
│       │   └── images/
│       │
│       └── data/                 # Static data
│           └── dashboardData.js
│
└── backend/                        # Express.js Backend
    ├── .env                       # Environment variables
    ├── .env.example              # Template for .env
    ├── .gitignore
    ├── package.json
    ├── README.md
    │
    └── src/
        ├── server.js              # Express app entry point
        │
        ├── models/                # MongoDB Schemas
        │   ├── User.js           # User model with auth
        │   ├── Agent.js          # Agent model
        │   ├── BlogPost.js       # Blog post model
        │   └── Subscription.js   # Subscription models
        │
        ├── routes/                # API Routes
        │   ├── authRoutes.js     # Auth endpoints
        │   ├── agentRoutes.js    # Agent endpoints
        │   ├── userRoutes.js     # User endpoints
        │   └── dashboardRoutes.js # Dashboard endpoints
        │
        ├── controllers/           # Business Logic
        │   ├── authController.js    # Auth logic
        │   ├── agentController.js   # Agent logic
        │   ├── userController.js    # User logic
        │   └── dashboardController.js
        │
        ├── middleware/            # Custom Middleware
        │   ├── auth.js           # JWT auth middleware
        │   └── errorHandler.js   # Error handling
        │
        ├── config/               # Configuration
        │   ├── database.js      # MongoDB connection
        │   └── env.js           # Environment config
        │
        └── utils/                # Utilities
            └── validators.js     # Input validation
```

## Connection Points

### How Frontend Communicates with Backend

```
Frontend (Port 5173)
    │
    └─ src/services/
       ├─ api.js (Base HTTP client)
       │   └─ axios/fetch to http://localhost:5000/api
       │
       ├─ authService.js
       │   └─ Calls api.post('/auth/login')
       │       └─ Backend POST /api/auth/login
       │
       ├─ agentService.js
       │   ├─ Calls api.get('/agents')
       │   │   └─ Backend GET /api/agents
       │   ├─ Calls api.post('/agents')
       │   │   └─ Backend POST /api/agents
       │   └─ Calls api.post('/agents/:id/execute')
       │       └─ Backend POST /api/agents/:id/execute
       │
       └─ userService.js
           ├─ Calls api.get('/dashboard/stats')
           │   └─ Backend GET /api/dashboard/stats
           └─ Calls api.get('/dashboard/recent-posts')
               └─ Backend GET /api/dashboard/recent-posts

Backend (Port 5000)
    │
    ├─ server.js (Entry point)
    │   ├─ Connects to MongoDB
    │   ├─ Sets up middleware
    │   └─ Mounts routes
    │
    ├─ routes/
    │   ├─ authRoutes.js
    │   │   ├─ POST /auth/register → authController.register
    │   │   ├─ POST /auth/login → authController.login
    │   │   ├─ GET /auth/me → authController.getMe
    │   │   └─ POST /auth/logout → authController.logout
    │   │
    │   ├─ agentRoutes.js
    │   │   ├─ GET /agents → agentController.getAllAgents
    │   │   ├─ GET /agents/:id → agentController.getAgentById
    │   │   ├─ POST /agents → agentController.createAgent
    │   │   ├─ PUT /agents/:id → agentController.updateAgent
    │   │   ├─ DELETE /agents/:id → agentController.deleteAgent
    │   │   └─ POST /agents/:id/execute → agentController.executeAgent
    │   │
    │   ├─ userRoutes.js
    │   │   ├─ GET /users/:id → userController.getUserProfile
    │   │   ├─ PUT /users/:id → userController.updateUserProfile
    │   │   ├─ GET /users/:id/agents → userController.getUserAgents
    │   │   └─ DELETE /users/:id → userController.deleteUser
    │   │
    │   └─ dashboardRoutes.js
    │       ├─ GET /dashboard/stats → dashboardController.getDashboardStats
    │       ├─ GET /dashboard/recent-posts → dashboardController.getRecentPosts
    │       └─ GET /dashboard/categories → dashboardController.getCategoryData
    │
    └─ models/
        └─ MongoDB Collections
            ├─ users
            ├─ agents
            ├─ blogposts
            └─ subscriptions
```

## Key Files for Integration

### Frontend Integration Files
- `src/services/api.js` - Main API client (uses http://localhost:5000/api)
- `src/services/authService.js` - Authentication integration
- `src/services/agentService.js` - Agent CRUD operations
- `src/services/userService.js` - User operations
- `src/context/AuthContext.jsx` - Auth state with token management
- `.env` - API URL configuration

### Backend Integration Files
- `src/server.js` - Express setup with CORS for frontend
- `src/config/database.js` - MongoDB connection
- `src/middleware/auth.js` - JWT token verification
- `src/routes/*.js` - API endpoint definitions
- `src/controllers/*.js` - Business logic
- `.env` - Backend configuration

## Environment Setup

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK_DATA=false
```

### Backend (.env)
```
MONGODB_URI=mongodb://localhost:27017/ai-agents
JWT_SECRET=your_secret_key
FRONTEND_URL=http://localhost:5173
```

## Dependencies

### Frontend (package.json)
```json
{
  "react": "^18.x",
  "react-router-dom": "^6.x",
  "axios": "^1.x or fetch API",
  "tailwindcss": "^3.x"
}
```

### Backend (package.json)
```json
{
  "express": "^4.18.x",
  "mongoose": "^8.x",
  "jsonwebtoken": "^9.x",
  "bcryptjs": "^2.4.x",
  "cors": "^2.8.x"
}
```

## Deployment Checklist

- [ ] Backend and frontend running locally
- [ ] All API endpoints tested
- [ ] Environment variables configured
- [ ] MongoDB connected
- [ ] JWT authentication working
- [ ] CORS properly configured
- [ ] Error handling in place
- [ ] Input validation working
- [ ] Ready to deploy to production servers
