const express = require('express');
const router = express.Router();
const { audioUpload, uploadMeeting, getMeetings, getMeetingById, deleteMeeting } = require('../controllers/meetingController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/upload', audioUpload.single('audio'), uploadMeeting);
router.get('/', getMeetings);
router.get('/:id', getMeetingById);
router.delete('/:id', adminOnly, deleteMeeting);

module.exports = router;
