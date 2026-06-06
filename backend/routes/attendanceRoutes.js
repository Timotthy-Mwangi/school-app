const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  markAttendance,
  getAttendanceByStudent,
  getAttendanceByClass,
  getAttendanceByDate,
  updateAttendance,
  deleteAttendance
} = require('../controllers/attendanceController');

const router = express.Router();

router.post('/', protect, authorize(['Admin', 'Teacher', 'Office Staff', 'Secretary', 'Librarian', 'Director/Principle', 'Accountant']), markAttendance);
router.get('/student/:studentId', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian', 'Accountant']), getAttendanceByStudent);
router.get('/class/:className/:division', protect, authorize(['Admin', 'Teacher', 'Secretary', 'Librarian', 'Director/Principle', 'Accountant']), getAttendanceByClass);
router.get('/date/:date', protect, authorize(['Admin', 'Teacher', 'Secretary', 'Librarian', 'Director/Principle', 'Accountant']), getAttendanceByDate);
router.put('/:id', protect, authorize(['Admin', 'Teacher']), updateAttendance);
router.delete('/:id', protect, authorize(['Admin']), deleteAttendance);

module.exports = router;