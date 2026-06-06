const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getMeritReport,
  getMeritByLevel,
  getMeritByStream,
  generateExamReport
} = require('../controllers/reportController');

const router = express.Router();

// All roles can access merit reports
router.get('/merit', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian']), getMeritReport);
router.get('/merit/level', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian']), getMeritByLevel);
router.get('/merit/stream', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian']), getMeritByStream);
router.get('/exam', protect, authorize(['Admin', 'Teacher', 'Director/Principle', 'Secretary', 'Librarian']), generateExamReport);

module.exports = router;