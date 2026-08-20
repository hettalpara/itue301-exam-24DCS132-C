# Library Book Management System

**ITUE301 — Advanced Web Development Frameworks**  
**Open-Book Practical Examination — Set B**  
**Roll No:** 24DCS132 | **Batch:** C

## Technology

- **Frontend:** React + Vite
- **Routing:** React Router
- **Backend:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

## Backend Setup

```bash
cd backend
npm install
node server.js
```

Backend runs on: http://localhost:5000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/v1/books | Get all books (in-memory) |
| GET | /api/v1/borrowings | Get all borrowings (in-memory) |
| POST | /api/v1/borrowings | Create a borrowing (in-memory) |
| POST | /api/v1/test/books | Create a book in MongoDB |
| POST | /api/v1/test/borrowings | Create a borrowing in MongoDB |

## MongoDB Setup

MongoDB is required for Task 5 (Mongoose schemas and validation).

1. Install MongoDB locally or use MongoDB Atlas.
2. Create a `.env` file inside `backend/`:

```
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

3. **Do not commit `.env` to Git.**

## Environment Variables

| Variable | Description |
|----------|-------------|
| MONGO_URI | MongoDB connection string |
| PORT | Backend server port (default: 5000) |

## Task 5 — MongoDB Demo

To test MongoDB operations and validation:

```bash
cd backend
node demo.js
```

This will:
- Insert a Book, Member, and Borrowing document
- Demonstrate validation error for missing required field (title)
- Demonstrate validation error for invalid enum value (status: "lost")

## Git

```bash
git init
git add .
git commit -m "Complete ITUE301 Set B practical"
git branch -M main
```

Get commit SHA:

```bash
git rev-parse HEAD
```
