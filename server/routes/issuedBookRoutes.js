const express = require('express');
const {
  issueBook,
  returnBook,
  getIssuedBooks,
} = require('../controllers/issuedBookController');

const router = express.Router();

router.get('/', getIssuedBooks);
router.post('/', issueBook);
router.put('/:id/return', returnBook);

module.exports = router;
