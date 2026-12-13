const mongoose = require('mongoose');
const Student = require('../models/Student');
const IssuedBook = require('../models/IssuedBook');

const handleError = (res, error) => {
  if (error.code === 11000) {
    const duplicateField = error.keyPattern
      ? Object.keys(error.keyPattern)[0]
      : null;
    const messages = {
      rollNumber: 'A student with this roll number already exists.',
      email: 'A student with this email already exists.',
    };

    return res.status(409).json({
      message: messages[duplicateField]
        || 'A student with this roll number or email already exists.',
    });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }

  console.error('Student controller error:', error);
  return res.status(500).json({ message: 'Server error' });
};

const isValidStudentId = (id) => mongoose.isObjectIdOrHexString(id);

const getStudents = async (req, res) => {
  try {
    const students = await Student.find();
    return res.status(200).json(students);
  } catch (error) {
    return handleError(res, error);
  }
};

const getStudentById = async (req, res) => {
  try {
    if (!isValidStudentId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid student ID' });
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json(student);
  } catch (error) {
    return handleError(res, error);
  }
};

const createStudent = async (req, res) => {
  try {
    const student = await Student.create(req.body);
    return res.status(201).json(student);
  } catch (error) {
    return handleError(res, error);
  }
};

const updateStudent = async (req, res) => {
  try {
    if (!isValidStudentId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid student ID' });
    }

    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json(student);
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteStudent = async (req, res) => {
  try {
    if (!isValidStudentId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid student ID' });
    }

    const activeIssue = await IssuedBook.exists({
      student: req.params.id,
      status: 'Issued',
    });
    if (activeIssue) {
      return res.status(409).json({
        message: 'Cannot delete a student while they have an issued book.',
      });
    }

    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    return res.status(200).json({
      message: 'Student deleted successfully',
      student,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
