const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  enterGrade,
  getGradesByStudent,
  getAllGrades,
  getGradesByClass,
  updateGrade,
  deleteGrade,
  getGradeSummary
} = require('../controllers/gradeController');

const router = express.Router();

// Admin, Teacher, Director/Principle, Secretary - Full access to grades
router.post('/', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary']), enterGrade);
router.get('/', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian']), getAllGrades);
router.get('/student/:studentId', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian']), getGradesByStudent);
router.get('/class/:className', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian']), getGradesByClass);
router.get('/summary/:class/:term', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian']), getGradeSummary);
router.put('/:id', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary']), updateGrade);
router.delete('/:id', protect, authorize(['Admin', 'Director/Principle']), deleteGrade);

module.exports = router;