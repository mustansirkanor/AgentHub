# AI Agents Platform - Full Setup Guide

## Prerequisites

- Node.js v18+
- MongoDB (local or cloud instance)
- npm or yarn

## Project Structure

```
AI_agents/
├── frontend/          # React + Vite application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── context/       # React context
│   │   ├── hooks/         # Custom hooks
│   │   └── utils/         # Utility functions
│   ├── package.json
│   └── .env
└── backend/           # Express.js backend
    ├── src/
    │   ├── models/        # MongoDB schemas
    │   ├── routes/        # API routes
    │   ├── controllers/   # Business logic
    │   ├── middleware/    # Custom middleware
    │   ├── config/        # Configuration
    │   ├── utils/         # Utilities
    │   └── server.js      # App entry point
    ├── package.json
    └── .env
```

## Backend Setup

### 1. Navigate to backend directory

```bash
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure MongoDB

**Option A: Local MongoDB**
- Install MongoDB from https://www.mongodb.com/try/download/community
- Start MongoDB service
- Default connection: `mongodb://localhost:27017/ai-agents`

**Option B: MongoDB Atlas (Cloud)**
- Create account at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get connection string and update in `.env`:
  ```
  MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-agents
  ```

### 4. Configure Environment Variables

Edit `.env` file:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-agents
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

### 5. Start the backend server

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

## Frontend Setup

### 1. Navigate to frontend directory

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Edit `.env` file:

```
VITE_API_URL=http://localhost:5000/api
VITE_PYTHON_API_URL=http://localhost:8000
VITE_USE_MOCK_DATA=false
```

### 4. Start the frontend development server

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires token)
- `POST /api/auth/logout` - Logout user

### Agents
- `GET /api/agents` - Get all agents
- `GET /api/agents/:id` - Get agent details
- `POST /api/agents` - Create agent (requires auth)
- `PUT /api/agents/:id` - Update agent (requires auth)
- `DELETE /api/agents/:id` - Delete agent (requires auth)
- `POST /api/agents/:id/execute` - Execute agent (requires auth)

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile (requires auth)
- `GET /api/users/:id/agents` - Get user's agents
- `DELETE /api/users/:id` - Delete user account (requires auth)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (requires auth)
- `GET /api/dashboard/recent-posts` - Get recent blog posts
- `GET /api/dashboard/categories` - Get category data

## Testing the Connection

### 1. Check backend health

Open in browser or use curl:

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running"
}
```

### 2. Register a new user

Using curl:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Password123",
    "passwordConfirm": "Password123"
  }'
```

Expected response:
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### 3. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'
```

### 4. Create an Agent

Using the token from login response:

```bash
curl -X POST http://localhost:5000/api/agents \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Content Writer",
    "description": "An AI agent for writing content",
    "category": "Content",
    "capabilities": ["write", "edit", "summarize"],
    "tags": ["ai", "content"]
  }'
```

## Troubleshooting

### Backend won't start
- Check if port 5000 is already in use
- Verify MongoDB is running
- Check `.env` file is properly configured

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check `.env` VITE_API_URL is correct
- Check browser console for CORS errors
- Make sure backend CORS is configured properly (check in `server.js`)

### MongoDB connection error
- If using local: Make sure MongoDB daemon is running
- If using Atlas: Check internet connection and connection string
- Verify firewall allows MongoDB connections

### Authentication errors
- Clear browser localStorage: `localStorage.clear()`
- Check JWT_SECRET in backend `.env`
- Verify token is being sent in Authorization header

## Development Tips

1. **Frontend development**
   - Frontend runs at `http://localhost:5173`
   - Hot reload enabled automatically
   - Check browser console for errors

2. **Backend development**
   - Backend runs at `http://localhost:5000`
   - Nodemon watches for file changes
   - Check terminal for error logs

3. **Testing APIs**
   - Use Postman or VS Code REST Client
   - Always include `Authorization: Bearer <token>` header for protected routes
   - Content-Type should be `application/json`

4. **Database**
   - Use MongoDB Compass to visualize data
   - Check collections: users, agents, blogposts, subscriptions

## Next Steps

1. Implement more features (blog posts, subscriptions, etc.)
2. Add file upload functionality
3. Connect to real AI/LLM APIs
4. Deploy to production (Vercel for frontend, Heroku/Railway for backend)
5. Setup CI/CD pipeline
6. Add unit and integration tests

## Useful Commands

### Backend
```bash
npm install          # Install dependencies
npm run dev          # Start development server
npm start            # Start production server
npm test             # Run tests
```

### Frontend
```bash
npm install          # Install dependencies
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Support

For issues or questions:
1. Check the error message in the terminal/console
2. Review the README files in frontend and backend folders
3. Check API response status and error messages
4. Verify environment variables are set correctly
