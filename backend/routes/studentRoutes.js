const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/authMiddleware')
const { getStudents, addStudent, updateStudent, deleteStudent, getFeesDetails, getLibraryHistory } = require('../controllers/studentController')

// Get student details
router.get('/', protect, authorize(['Admin', 'Accountant', 'Teacher', 'Librarian', 'Director/Principle', 'Secretary']), getStudents);

// Create a student data
router.post('/', protect, authorize(['Admin', 'Accountant']), addStudent);

// Update a student data
router.patch('/:id', protect, authorize(['Admin', 'Accountant']), updateStudent);

// Delete a student data (Admin only with restore option)
router.delete('/:id', protect, authorize(['Admin']), deleteStudent);

module.exports = router