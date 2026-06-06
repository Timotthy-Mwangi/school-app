const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createNotice,
  getNotices,
  updateNotice,
  deleteNotice,
  approveNotice,
  archiveNotice
} = require('../controllers/noticeController');

const router = express.Router();

router.post('/', protect, authorize(['Secretary', 'Admin']), createNotice);
router.get('/', protect, getNotices);
router.put('/:id/approve', protect, authorize(['Admin', 'Director/Principle']), approveNotice);
router.put('/:id/archive', protect, authorize(['Secretary', 'Admin']), archiveNotice);
router.put('/:id', protect, authorize(['Secretary', 'Admin']), updateNotice);
router.delete('/:id', protect, authorize(['Secretary', 'Admin']), deleteNotice);

module.exports = router;