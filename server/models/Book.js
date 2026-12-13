const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  author: {
    type: String,
    required: true,
    trim: true,
  },
  isbn: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    trim: true,
  },
  quantity: {
    type: Number,
    min: 0,
    default: 0,
  },
  availableCopies: {
    type: Number,
    min: 0,
    default: 0,
  },
});

const Book = mongoose.model('Book', bookSchema);

module.exports = Book;
