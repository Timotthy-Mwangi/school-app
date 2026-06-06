const express = require('express')
const router = express.Router()
const { protect, authorize } = require('../middleware/authMiddleware')
const { 
    getFeesDetails, 
    addFeesRemark, 
    updateFeeRemark, 
    deleteFeeRemark,
    approveFeeRemark,
    restoreFeeRemark
} = require('../controllers/feesController')

// Get fee details (Admin, Accountant, Secretary, Director/Principle, Librarian)
router.get('/', protect, authorize(['Admin', 'Accountant', 'Secretary', 'Director/Principle', 'Librarian']), getFeesDetails);

// Create a new fee data (Accountant submits for approval)
router.post('/', protect, authorize(['Admin', 'Accountant']), addFeesRemark);

// Update a fee data (Accountant can only update pending, Admin can update any)
router.patch('/:id', protect, authorize(['Admin', 'Accountant']), updateFeeRemark);

// Approve fee records (Admin/Director/Principle only)
router.put('/:id/approve', protect, authorize(['Admin', 'Director/Principle']), approveFeeRemark);

// Delete a fee data (Admin only - soft delete with restore)
router.delete('/:id', protect, authorize(['Admin']), deleteFeeRemark);

// Restore fee records (Admin only)
router.put('/:id/restore', protect, authorize(['Admin']), restoreFeeRemark);

module.exports = router