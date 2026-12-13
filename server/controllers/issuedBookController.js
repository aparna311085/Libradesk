const mongoose = require('mongoose');
const IssuedBook = require('../models/IssuedBook');
const Book = require('../models/Book');
const Student = require('../models/Student');

const handleError = (res, error) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }

  if (error.code === 11000) {
    return res.status(409).json({ message: 'This book issue already exists.' });
  }

  console.error('Issued book controller error:', error);
  return res.status(500).json({ message: 'Server error' });
};

const isValidObjectId = (id) => mongoose.isObjectIdOrHexString(id);

const restoreIssuedStatus = async (issuedBookId, returnDate) => {
  const result = await IssuedBook.updateOne(
    {
      _id: issuedBookId,
      status: 'Returned',
      returnDate,
    },
    {
      $set: { status: 'Issued' },
      $unset: { returnDate: 1 },
    },
  );

  if (result.matchedCount === 0) {
    throw new Error('Could not restore the issued-book status.');
  }
};

const issueBook = async (req, res) => {
  const { bookId, studentId } = req.body || {};
  let stockReserved = false;

  try {
    if (!isValidObjectId(bookId) || !isValidObjectId(studentId)) {
      return res.status(400).json({ message: 'Invalid book ID or student ID' });
    }

    const [book, student] = await Promise.all([
      Book.findById(bookId),
      Student.findById(studentId),
    ]);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const reservedBook = await Book.findOneAndUpdate(
      { _id: bookId, availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 } },
      { new: true },
    );

    if (!reservedBook) {
      const existingBook = await Book.exists({ _id: bookId });
      if (!existingBook) {
        return res.status(404).json({ message: 'Book not found' });
      }

      return res.status(409).json({ message: 'No copies of this book are available' });
    }

    stockReserved = true;
    const issueDate = new Date();
    const dueDate = new Date(issueDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    const issuedBook = await IssuedBook.create({
      book: bookId,
      student: studentId,
      issueDate,
      dueDate,
      status: 'Issued',
    });
    stockReserved = false;

    return res.status(201).json(issuedBook);
  } catch (error) {
    if (stockReserved) {
      try {
        const rollback = await Book.updateOne(
          { _id: bookId },
          { $inc: { availableCopies: 1 } },
        );
        if (rollback.matchedCount === 0) {
          console.error('Could not restore reserved book stock after issue failure');
        }
      } catch (rollbackError) {
        console.error('Could not restore reserved book stock:', rollbackError);
      }
    }

    return handleError(res, error);
  }
};

const returnBook = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid issued book ID' });
    }

    const issuedBook = await IssuedBook.findById(id);
    if (!issuedBook) {
      return res.status(404).json({ message: 'Issued book record not found' });
    }

    if (issuedBook.status !== 'Issued') {
      return res.status(409).json({ message: 'This book has already been returned' });
    }

    const returnDate = new Date();
    const returnedBook = await IssuedBook.findOneAndUpdate(
      { _id: id, status: 'Issued' },
      { $set: { status: 'Returned', returnDate } },
      { new: true },
    );

    if (!returnedBook) {
      return res.status(409).json({ message: 'This book has already been returned' });
    }

    try {
      const stockUpdate = await Book.updateOne(
        { _id: issuedBook.book },
        { $inc: { availableCopies: 1 } },
      );

      if (stockUpdate.matchedCount === 0) {
        await restoreIssuedStatus(id, returnDate);
        return res.status(404).json({ message: 'Book not found' });
      }
    } catch (error) {
      try {
        await restoreIssuedStatus(id, returnDate);
      } catch (rollbackError) {
        console.error('Could not restore issued-book status after return failure:', rollbackError);
      }

      throw error;
    }

    return res.status(200).json(returnedBook);
  } catch (error) {
    return handleError(res, error);
  }
};

const getIssuedBooks = async (req, res) => {
  try {
    const issuedBooks = await IssuedBook.find({ status: 'Issued' })
      .populate('book')
      .populate('student');

    return res.status(200).json(issuedBooks);
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  issueBook,
  returnBook,
  getIssuedBooks,
};
