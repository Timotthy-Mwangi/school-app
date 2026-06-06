const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/authMiddleware')
const { getLibraryHistory, addLibraryHistory, updateLibraryHistory, deleteLibraryHistory } = require('../controllers/libraryController')

// Get library history
router.get('/', protect, authorize(['Admin', 'Office Staff', 'Librarian', 'Secretary', 'Director/Principle', 'Accountant', 'Teacher']), getLibraryHistory);

// Add new Library History (Librarian only)
router.post('/', protect, authorize(['Admin', 'Librarian']), addLibraryHistory)

// Update Library History (Librarian only)
router.patch('/:id', protect, authorize(['Admin', 'Librarian']), updateLibraryHistory)

// Delete Library History (Librarian only - can only delete if not issued)
router.delete('/:id', protect, authorize(['Admin', 'Librarian']), deleteLibraryHistory)

module.exports = router