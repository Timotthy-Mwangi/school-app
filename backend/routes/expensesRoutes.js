const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/authMiddleware')
const { 
    getExpenses, 
    addExpense, 
    updateExpense, 
    deleteExpense,
    approveExpense,
    rejectExpense,
    restoreExpense
} = require('../controllers/expensesController')

// Get expenses (Admin, Accountant, Director/Principle, Librarian)
router.get('/', protect, authorize(['Admin', 'Accountant', 'Director/Principle', 'Librarian']), getExpenses);

// Create a new expense (Accountant submits for approval)
router.post('/', protect, authorize(['Admin', 'Accountant', 'Director/Principle']), addExpense);

// Update an expense (Accountant can only update pending own items, Admin can update any)
router.patch('/:id', protect, authorize(['Admin', 'Accountant', 'Director/Principle']), updateExpense);

// Approve expense (Admin/Director/Principle only)
router.put('/:id/approve', protect, authorize(['Admin', 'Director/Principle']), approveExpense);

// Reject expense (Admin/Director/Principle only)
router.put('/:id/reject', protect, authorize(['Admin', 'Director/Principle']), rejectExpense);

// Delete an expense (Admin only - soft delete with restore)
router.delete('/:id', protect, authorize(['Admin']), deleteExpense);

// Restore expenses (Admin only)
router.put('/:id/restore', protect, authorize(['Admin']), restoreExpense);

module.exports = router
