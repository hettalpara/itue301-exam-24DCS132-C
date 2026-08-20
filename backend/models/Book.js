const mongoose = require('mongoose')

// creating book schema
const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  isbn: { type: String, unique: true },
  available: { type: Boolean, default: true }
})

// creating model from schema and exporting it
const Book = mongoose.model('Book', bookSchema)
module.exports = Book
