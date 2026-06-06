const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  registerUser,
  loginUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  enableTwoFactor,
  disableTwoFactor
} = require('../controllers/authController');

const router = express.Router();

router.post('/login', loginUser);
router.post('/register', registerUser);

// Protected routes - Admin only
router.get('/users', protect, authorize(['Admin']), getUsers);
router.get('/users/:id', protect, authorize(['Admin']), getUserById);
router.put('/users/:id', protect, authorize(['Admin']), updateUser);
router.delete('/users/:id', protect, authorize(['Admin']), deleteUser);
router.post('/2fa/enable', protect, authorize(['Admin', 'Director/Principle', 'Accountant']), enableTwoFactor);
router.post('/2fa/disable', protect, authorize(['Admin', 'Director/Principle', 'Accountant']), disableTwoFactor);

module.exports = router;