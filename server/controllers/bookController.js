const mongoose = require('mongoose');
const Book = require('../models/Book');
const IssuedBook = require('../models/IssuedBook');

const handleError = (res, error) => {
  if (error.code === 11000) {
    return res.status(409).json({
      message: 'A book with this ISBN already exists.',
    });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }

  console.error('Book controller error:', error);
  return res.status(500).json({ message: 'Server error' });
};

const isValidBookId = (id) => mongoose.isObjectIdOrHexString(id);

const getBooks = async (req, res) => {
  try {
    const books = await Book.find();
    return res.status(200).json(books);
  } catch (error) {
    return handleError(res, error);
  }
};

const getBookById = async (req, res) => {
  try {
    if (!isValidBookId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json(book);
  } catch (error) {
    return handleError(res, error);
  }
};

const createBook = async (req, res) => {
  try {
    const book = await Book.create(req.body);
    return res.status(201).json(book);
  } catch (error) {
    return handleError(res, error);
  }
};

const updateBook = async (req, res) => {
  try {
    if (!isValidBookId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json(book);
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteBook = async (req, res) => {
  try {
    if (!isValidBookId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid book ID' });
    }

    const activeIssue = await IssuedBook.exists({
      book: req.params.id,
      status: 'Issued',
    });
    if (activeIssue) {
      return res.status(409).json({
        message: 'Cannot delete a book while it is issued to a student.',
      });
    }

    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json({ message: 'Book deleted successfully', book });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};
