const express = require('express');
const router = express.Router();
const { searchExpertise, getMySkills } = require('../controllers/expertiseController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/search', searchExpertise);
router.get('/me', getMySkills);

module.exports = router;
