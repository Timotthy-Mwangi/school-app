const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getAllClasses, getStreamsByClass, getAllStreams, getAllSubjects } = require('../controllers/dataController');

router.get('/data/classes', protect, getAllClasses);
router.get('/data/classes/:className/streams', protect, getStreamsByClass);
router.get('/data/streams', protect, getAllStreams);
router.get('/data/subjects', protect, getAllSubjects);

module.exports = router;
