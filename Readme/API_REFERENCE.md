# API Quick Reference

## Base URL
```
http://localhost:5000/api
```

## Authentication Header
```
Authorization: Bearer {token}
```

## Response Format
```json
{
  "success": true/false,
  "data": {},
  "message": "string"
}
```

---

## Authentication Routes

### Register
```
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "passwordConfirm": "Password123"
}

Response:
{
  "success": true,
  "token": "eyJ...",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123"
}

Response:
{
  "success": true,
  "token": "eyJ...",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

### Get Current User
```
GET /auth/me
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "subscription": {
      "plan": "free",
      "status": "active"
    }
  }
}
```

---

## Agent Routes

### Get All Agents
```
GET /agents?category=Content&search=writing&page=1&limit=10

Response:
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "name": "Content Writer",
      "description": "Writes content",
      "category": "Content",
      "creator": { "name": "John", "email": "john@example.com" },
      "capabilities": ["write", "edit"],
      "tags": ["content"],
      "ratings": { "average": 4.5, "count": 10 },
      "usage": { "totalExecutions": 50 },
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 25,
    "page": 1,
    "pages": 3
  }
}
```

### Get Agent by ID
```
GET /agents/{id}

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "Content Writer",
    "description": "...",
    "category": "Content",
    ...
  }
}
```

### Create Agent
```
POST /agents
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "My Agent",
  "description": "Description of my agent",
  "category": "Content",
  "capabilities": ["write", "edit"],
  "tags": ["ai", "content"]
}

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "My Agent",
    ...
  }
}
```

### Update Agent
```
PUT /agents/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description",
  ...
}

Response:
{
  "success": true,
  "data": { ... }
}
```

### Delete Agent
```
DELETE /agents/{id}
Authorization: Bearer {token}

Response:
{
  "success": true,
  "message": "Agent deleted successfully"
}
```

### Execute Agent
```
POST /agents/{id}/execute
Authorization: Bearer {token}
Content-Type: application/json

{
  "prompt": "Write a blog post about AI",
  "params": {}
}

Response:
{
  "success": true,
  "data": {
    "agentId": "...",
    "agentName": "Content Writer",
    "executedAt": "2024-01-01T00:00:00Z",
    "status": "completed",
    "output": "Generated content here..."
  }
}
```

---

## User Routes

### Get User Profile
```
GET /users/{userId}

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "subscription": { ... },
    "profile": {
      "avatar": "url",
      "bio": "...",
      "company": "...",
      "location": "..."
    }
  }
}
```

### Update User Profile
```
PUT /users/{userId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Name",
  "profile": {
    "bio": "New bio",
    "company": "New Company",
    "location": "New Location"
  }
}

Response:
{
  "success": true,
  "data": { ... }
}
```

### Get User Agents
```
GET /users/{userId}/agents

Response:
{
  "success": true,
  "data": [
    { agent objects }
  ]
}
```

### Delete User Account
```
DELETE /users/{userId}
Authorization: Bearer {token}

Response:
{
  "success": true,
  "message": "User account deleted successfully"
}
```

---

## Dashboard Routes

### Get Dashboard Stats
```
GET /dashboard/stats
Authorization: Bearer {token}

Response:
{
  "success": true,
  "data": {
    "platform": {
      "totalUsers": 100,
      "totalAgents": 50,
      "publicAgents": 45,
      "totalPosts": 25
    },
    "user": {
      "agents": 5,
      "totalExecutions": 150
    }
  }
}
```

### Get Recent Posts
```
GET /dashboard/recent-posts?limit=6

Response:
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "title": "Post Title",
      "content": "...",
      "author": { "name": "...", "email": "..." },
      "category": "AI",
      "tags": ["ai"],
      "views": 100,
      "likes": 20,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### Get Category Data
```
GET /dashboard/categories

Response:
{
  "success": true,
  "data": [
    { "name": "Content", "value": 15 },
    { "name": "Analysis", "value": 12 },
    { "name": "Development", "value": 10 },
    ...
  ]
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Server Error |

---

## Common Error Messages

```json
{
  "success": false,
  "message": "Email already in use"
}

{
  "success": false,
  "message": "Invalid credentials"
}

{
  "success": false,
  "message": "Not authorized to access this route"
}

{
  "success": false,
  "message": "Agent not found"
}
```

---

## Testing with cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"Pass123","passwordConfirm":"Pass123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"Pass123"}'

# Get current user (replace TOKEN)
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"

# Get all agents
curl http://localhost:5000/api/agents

# Create agent (requires token)
curl -X POST http://localhost:5000/api/agents \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"name":"Test","description":"Test agent","category":"Content","capabilities":["test"],"tags":["test"]}'
```

---

## Notes

- All timestamps are in ISO 8601 format
- Tokens expire based on JWT_EXPIRE setting (default: 7 days)
- Protected routes require Bearer token in Authorization header
- CORS is enabled for frontend URL specified in .env
- Rate limiting is applied to prevent abuse
- All passwords are hashed using bcryptjs
