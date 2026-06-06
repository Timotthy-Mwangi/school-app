const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/authMiddleware')
const { 
    getTimetable, 
    addTimetableEntry, 
    updateTimetableEntry, 
    deleteTimetableEntry,
    restoreTimetableEntry
} = require('../controllers/timetableController')

// Get timetable (Admin, Secretary, Director/Principle, Teacher, Librarian)
router.get('/', protect, authorize(['Admin', 'Secretary', 'Director/Principle', 'Teacher', 'Librarian']), getTimetable);

// Create a new timetable entry (Admin, Secretary, Director/Principle, Teacher, Librarian)
router.post('/', protect, authorize(['Admin', 'Secretary', 'Director/Principle', 'Teacher', 'Librarian']), addTimetableEntry);

// Update a timetable entry (Admin, Secretary, Director/Principle, Teacher, Librarian)
router.patch('/:id', protect, authorize(['Admin', 'Secretary', 'Director/Principle', 'Teacher', 'Librarian']), updateTimetableEntry);

// Delete a timetable entry (Admin only - soft delete with restore)
router.delete('/:id', protect, authorize(['Admin']), deleteTimetableEntry);

// Restore a timetable entry (Admin only)
router.put('/:id/restore', protect, authorize(['Admin']), restoreTimetableEntry);

module.exports = router
