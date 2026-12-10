# Blog API

A RESTful API for managing a blog with user authentication built with Node.js, Express.js, and MongoDB.

## Features

- 🔐 **User Authentication** - Register, Login, and Profile management with JWT
- 📝 **Blog Posts CRUD** - Create, Read, Update, Delete blog posts
- 🔒 **Authorization** - Users can only edit/delete their own posts
- 🏷️ **Tags** - Categorize posts with tags
- 📄 **Pagination** - Built-in pagination for listing posts
- ✅ **Input Validation** - Request body validation on all endpoints
- 🐛 **Error Handling** - Consistent error responses across the API

## Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/) (v4.4 or higher) running locally or a cloud instance
- npm (comes with Node.js)

## Quick Start

1. **Clone and install dependencies**
   ```bash
   cd blog-api
   npm install
   ```

2. **Configure environment variables**
   
   Edit the `.env` file in the root directory:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/blog-api
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   JWT_EXPIRES_IN=7d
   ```

3. **Start MongoDB**
   
   Make sure MongoDB is running on your machine. If using a cloud instance, update `MONGODB_URI` in `.env`.

4. **Run the server**
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Verify it's running**
   ```bash
   curl http://localhost:5000/api/health
   ```
   Expected response: `{ "success": true, "message": "Blog API is running", ... }`

## API Documentation

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:------------:|
| POST | `/api/auth/register` | Register a new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET | `/api/auth/me` | Get current user profile | ✅ |

### Blog Posts

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|:------------:|
| GET | `/api/posts` | Get all published posts | ❌ |
| GET | `/api/posts/:id` | Get a single post | ❌ |
| GET | `/api/posts/my/all` | Get logged-in user's posts | ✅ |
| POST | `/api/posts` | Create a new post | ✅ |
| PUT | `/api/posts/:id` | Update a post | ✅ (Owner) |
| DELETE | `/api/posts/:id` | Delete a post | ✅ (Owner) |

### Query Parameters for GET /api/posts

| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | Number | Page number (default: 1) |
| `limit` | Number | Posts per page (default: 10) |
| `tag` | String | Filter by tag |
| `author` | String | Filter by author ID |

## Example API Calls

### Register a user
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com", "password": "password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "password": "password123"}'
```

### Create a post (authenticated)
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title": "My First Post", "content": "This is the content of my first blog post.", "tags": ["javascript", "nodejs"]}'
```

## Project Structure

```
blog-api/
├── server.js              # Entry point
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables
├── .gitignore             # Git ignore file
├── README.md              # Documentation
├── src/
│   ├── config/
│   │   └── db.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Auth logic
│   │   └── postController.js  # Post CRUD logic
│   ├── middleware/
│   │   └── auth.js        # JWT authentication middleware
│   ├── models/
│   │   ├── User.js        # User data model
│   │   └── Post.js        # Post data model
│   ├── routes/
│   │   ├── auth.js        # Auth routes
│   │   └── posts.js       # Post routes
│   └── validation/
│       └── index.js       # Input validation
```

## Error Handling

All API responses follow a consistent format:

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

