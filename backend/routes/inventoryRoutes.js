const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/authMiddleware')
const { 
    getInventory, 
    addInventory, 
    updateInventory, 
    deleteInventory,
    approveInventory,
    rejectInventory,
    restoreInventory
} = require('../controllers/inventoryController')

// Get inventory (Admin, Accountant, Director/Principle, Librarian)
router.get('/', protect, authorize(['Admin', 'Accountant', 'Director/Principle', 'Librarian']), getInventory);

// Create a new inventory item (Accountant submits for approval)
router.post('/', protect, authorize(['Admin', 'Accountant', 'Director/Principle']), addInventory);

// Update an inventory item (Accountant can only update pending own items, Admin can update any)
router.patch('/:id', protect, authorize(['Admin', 'Accountant', 'Director/Principle']), updateInventory);

// Approve inventory items (Admin/Director/Principle only)
router.put('/:id/approve', protect, authorize(['Admin', 'Director/Principle']), approveInventory);

// Reject inventory items (Admin/Director/Principle only)
router.put('/:id/reject', protect, authorize(['Admin', 'Director/Principle']), rejectInventory);

// Delete an inventory item (Admin only - soft delete with restore)
router.delete('/:id', protect, authorize(['Admin']), deleteInventory);

// Restore inventory items (Admin only)
router.put('/:id/restore', protect, authorize(['Admin']), restoreInventory);

module.exports = router
