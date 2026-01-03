# AI Agents Platform - Backend

Node.js/Express backend for the AI Agents Platform with MongoDB integration.

## Features

- User authentication with JWT
- Agent management and execution
- Subscription/pricing system
- Blog posts management
- Dashboard analytics
- File uploads
- Rate limiting and security

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB
- npm or yarn

### Installation

1. Clone the repository
2. Navigate to the backend directory
3. Copy `.env.example` to `.env` and configure variables
4. Install dependencies:

```bash
npm install
```

### Running the Server

Development mode with hot reload:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Agents
- `GET /api/agents` - Get all agents
- `GET /api/agents/:id` - Get agent details
- `POST /api/agents` - Create agent
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent
- `POST /api/agents/:id/execute` - Execute agent

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:id/agents` - Get user's agents

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/recent-posts` - Get recent blog posts
- `GET /api/dashboard/categories` - Get category data

### Subscription
- `GET /api/subscription/plans` - Get subscription plans
- `POST /api/subscription/checkout` - Create subscription
- `GET /api/subscription/my-plan` - Get user's current plan

## Project Structure

```
backend/
├── src/
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   ├── config/          # Configuration files
│   ├── utils/           # Utility functions
│   └── server.js        # Express app entry point
├── .env.example         # Environment variables template
├── package.json         # Dependencies
└── README.md
```

## Environment Variables

See `.env.example` for all required environment variables.

## Security

- Password hashing with bcryptjs
- JWT authentication
- Rate limiting
- CORS protection
- Helmet.js for security headers
- Input validation with express-validator
