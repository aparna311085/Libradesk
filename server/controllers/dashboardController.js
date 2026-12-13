const Book = require('../models/Book');
const Student = require('../models/Student');
const IssuedBook = require('../models/IssuedBook');

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalBooks,
      totalStudents,
      issuedBooks,
      returnedBooks,
      availableCopiesResult,
    ] = await Promise.all([
      Book.countDocuments(),
      Student.countDocuments(),
      IssuedBook.countDocuments({ status: 'Issued' }),
      IssuedBook.countDocuments({ status: 'Returned' }),
      Book.aggregate([
        {
          $group: {
            _id: null,
            availableCopies: { $sum: '$availableCopies' },
          },
        },
      ]),
    ]);

    const availableCopies = availableCopiesResult.length
      ? availableCopiesResult[0].availableCopies
      : 0;

    return res.status(200).json({
      totalBooks,
      totalStudents,
      issuedBooks,
      returnedBooks,
      availableCopies,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getDashboardStats };
