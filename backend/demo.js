// demo.js - run this file to test mongodb operations
// command: node demo.js

require('dotenv').config()
const mongoose = require('mongoose')
const Book = require('./models/Book')
const Member = require('./models/Member')
const Borrowing = require('./models/Borrowing')

async function main() {
  // connect to mongodb
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Connected to MongoDB')

  // clear old data so we can run again
  await Book.deleteMany({})
  await Member.deleteMany({})
  await Borrowing.deleteMany({})

  // ---- INSERT OPERATION ----
  // inserting a book
  console.log('\n--- Inserting a Book ---')
  const book1 = await Book.create({
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    category: 'Fiction',
    isbn: '978-0062315007'
  })
  console.log('Book saved:', book1)

  // inserting a member
  console.log('\n--- Inserting a Member ---')
  const member1 = await Member.create({
    name: 'Het Patel',
    email: 'het@gmail.com',
    phone: '9876543210',
    department: 'CSE'
  })
  console.log('Member saved:', member1)

  // inserting a borrowing record (using member and book id)
  console.log('\n--- Inserting a Borrowing ---')
  const borrowing1 = await Borrowing.create({
    memberId: member1._id,
    bookId: book1._id,
    borrowDate: new Date(),
    returnDate: new Date('2026-09-01')
  })
  console.log('Borrowing saved:', borrowing1)

  // ---- VALIDATION ERROR 1: missing title ----
  console.log('\n--- Validation Error: missing title ---')
  try {
    await Book.create({
      author: 'Unknown',
      category: 'Science'
      // title is not given so it will give error
    })
  } catch (err) {
    console.log('Error:', err.message)
  }

  // ---- VALIDATION ERROR 2: invalid status ----
  console.log('\n--- Validation Error: invalid status ---')
  try {
    await Borrowing.create({
      memberId: member1._id,
      bookId: book1._id,
      borrowDate: new Date(),
      returnDate: new Date('2026-09-15'),
      status: 'lost' // "lost" is not allowed in enum
    })
  } catch (err) {
    console.log('Error:', err.message)
  }

  // disconnect
  await mongoose.disconnect()
  console.log('\nDisconnected from MongoDB. Done!')
}

main()
