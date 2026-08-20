const mongoose = require('mongoose')

// creating borrowing schema
const borrowingSchema = new mongoose.Schema({
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  borrowDate: { type: Date, required: true },
  returnDate: { type: Date, required: true },
  status: { type: String, enum: ['borrowed', 'returned', 'overdue'], default: 'borrowed' }
})

// creating model from schema and exporting it
const Borrowing = mongoose.model('Borrowing', borrowingSchema)
module.exports = Borrowing
