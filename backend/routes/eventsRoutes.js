const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/authMiddleware')
const { 
    getEvents, 
    addEvent, 
    updateEvent, 
    deleteEvent,
    cancelEvent,
    restoreEvent
} = require('../controllers/eventsController')

// Get events (Admin, Secretary, Director/Principle)
router.get('/', protect, authorize(['Admin', 'Secretary', 'Director/Principle']), getEvents);

// Create a new event (Admin, Secretary, Director/Principle)
router.post('/', protect, authorize(['Admin', 'Secretary', 'Director/Principle']), addEvent);

// Update an event (Admin, Secretary, Director/Principle)
router.patch('/:id', protect, authorize(['Admin', 'Secretary', 'Director/Principle']), updateEvent);

// Cancel an event (Admin, Secretary, Director/Principle)
router.put('/:id/cancel', protect, authorize(['Admin', 'Secretary', 'Director/Principle']), cancelEvent);

// Delete an event (Admin only - soft delete with restore)
router.delete('/:id', protect, authorize(['Admin']), deleteEvent);

// Restore an event (Admin only)
router.put('/:id/restore', protect, authorize(['Admin']), restoreEvent);

module.exports = router
