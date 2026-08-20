const mongoose = require('mongoose')

// creating member schema
const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  department: { type: String, required: true }
})

// creating model from schema and exporting it
const Member = mongoose.model('Member', memberSchema)
module.exports = Member
