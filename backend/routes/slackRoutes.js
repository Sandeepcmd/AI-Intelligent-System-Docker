const express = require('express');
const router = express.Router();
const { handleSlackEvents } = require('../controllers/slackController');

// Slack events endpoint — no auth middleware (Slack uses signing secret)
router.post('/events', handleSlackEvents);

module.exports = router;
