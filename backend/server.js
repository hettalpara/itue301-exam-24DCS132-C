const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 5000

// --- Task 3: In-memory data ---
const books = [
  {
    id: 1,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Programming',
    isbn: '9780132350884',
    available: true
  },
  {
    id: 2,
    title: 'JavaScript: The Good Parts',
    author: 'Douglas Crockford',
    category: 'Web Development',
    isbn: '9780596517748',
    available: false
  },
  {
    id: 3,
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    category: 'Computer Science',
    isbn: '9780262046305',
    available: true
  }
]

const borrowings = []

// --- Middleware ---
app.use(cors())
app.use(express.json())

// Custom request logger middleware
function requestLogger(req, res, next) {
  console.log(`[${req.method}] ${req.path} [${new Date().toISOString()}]`)
  next()
}

app.use(requestLogger)

// --- Task 5: MongoDB Mongoose Models ---
const mongoose = require('mongoose')
const Book = require('./models/Book')
const Member = require('./models/Member')
const Borrowing = require('./models/Borrowing')

// --- API Endpoints ---

// GET all books (In-memory for Task 3/4)
app.get('/api/v1/books', (req, res) => {
  res.status(200).json(books)
})

// GET all borrowings
app.get('/api/v1/borrowings', (req, res) => {
  res.status(200).json(borrowings)
})

// POST a new borrowing (Saves to in-memory AND updates MongoDB)
app.post('/api/v1/borrowings', async (req, res, next) => {
  try {
    const { memberName, bookTitle, borrowDate, returnDate, status } = req.body

    // 1. In-memory record for Task 3
    const newBorrowing = {
      id: borrowings.length + 1,
      memberName: memberName || 'Student',
      bookTitle: bookTitle || 'Clean Code',
      borrowDate: borrowDate || new Date().toISOString().split('T')[0],
      returnDate: returnDate || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      status: status || 'borrowed',
      ...req.body
    }
    borrowings.push(newBorrowing)

    // 2. Also persist & update in MongoDB if connected
    if (mongoose.connection.readyState === 1) {
      const sanitizedMemberName = memberName || 'Het Talpara'
      const sanitizedEmail = `${sanitizedMemberName.toLowerCase().replace(/\s+/g, '')}@example.com`

      // Find or create Member
      let member = await Member.findOne({ name: sanitizedMemberName })
      if (!member) {
        member = await Member.findOne({ email: sanitizedEmail })
      }
      if (!member) {
        member = await Member.create({
          name: sanitizedMemberName,
          email: sanitizedEmail,
          phone: '9876543210',
          department: 'CSE'
        })
      }

      // Find or create Book
      const sanitizedBookTitle = bookTitle || 'Clean Code'
      let book = await Book.findOne({
        title: { $regex: new RegExp(`^${sanitizedBookTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
      })
      if (!book) {
        book = await Book.create({
          title: sanitizedBookTitle,
          author: 'Robert C. Martin',
          category: 'Programming',
          isbn: `978-${Date.now().toString().slice(-10)}`,
          available: false
        })
      } else {
        book.available = false
        await book.save()
      }

      // Create Borrowing in MongoDB
      const mongoBorrowing = await Borrowing.create({
        memberId: member._id,
        bookId: book._id,
        borrowDate: new Date(borrowDate || Date.now()),
        returnDate: new Date(returnDate || Date.now() + 7 * 86400000),
        status: status || 'borrowed'
      })

      newBorrowing.mongoId = mongoBorrowing._id
    }

    res.status(201).json(newBorrowing)
  } catch (err) {
    next(err)
  }
})

// POST /api/v1/mongodb/seed - Seed Book, Member, and Borrowing with valid ObjectId references
app.post('/api/v1/mongodb/seed', async (req, res, next) => {
  try {
    // 1. Find or create Book
    let book = await Book.findOne({ isbn: '9780132350884' })
    if (!book) {
      book = await Book.create({
        title: 'Clean Code',
        author: 'Robert C. Martin',
        category: 'Programming',
        isbn: '9780132350884',
        available: true
      })
    }

    // 2. Find or create Member
    let member = await Member.findOne({ email: 'het.exam@example.com' })
    if (!member) {
      member = await Member.create({
        name: 'Het Talpara',
        email: 'het.exam@example.com',
        phone: '9876543210',
        department: 'CSE'
      })
    }

    // 3. Find or create Borrowing referencing member._id and book._id
    let borrowing = await Borrowing.findOne({ memberId: member._id, bookId: book._id })
    if (!borrowing) {
      borrowing = await Borrowing.create({
        memberId: member._id,
        bookId: book._id,
        borrowDate: new Date('2026-08-20'),
        returnDate: new Date('2026-08-27'),
        status: 'borrowed'
      })
    }

    res.status(201).json({
      success: true,
      message: 'MongoDB sample data ready',
      data: {
        book,
        member,
        borrowing
      }
    })
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Validation failed' })
    }
    next(err)
  }
})

// POST /api/v1/mongodb/validation-test - Demonstrates validation error for missing title
app.post('/api/v1/mongodb/validation-test', async (req, res, next) => {
  try {
    await Book.create({
      author: 'Test Author',
      category: 'Testing'
      // title omitted to trigger validation failure
    })
    res.status(200).json({ success: true, message: 'Created unexpectedly' })
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ success: false, message: 'Validation failed' })
    }
    next(err)
  }
})

// --- Global error handling middleware (must be last) ---
app.use((err, req, res, next) => {
  console.error(err.message)
  res.status(500).json({ success: false, message: 'Internal Server Error' })
})

// --- MongoDB connection + Server start ---
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI

if (MONGO_URI && MONGO_URI !== 'your_mongodb_connection_string') {
  mongoose.connect(MONGO_URI)
    .then(() => {
      console.log('MongoDB connected')
      app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`)
      })
    })
    .catch((err) => {
      console.error('MongoDB connection failed')
      console.log('Starting server without MongoDB...')
      app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT} (without MongoDB)`)
      })
    })
} else {
  console.log('No MONGO_URI set. Starting server without MongoDB...')
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT} (without MongoDB)`)
  })
}
