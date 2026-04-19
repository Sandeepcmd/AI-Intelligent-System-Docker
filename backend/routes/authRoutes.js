const express = require('express');
const router = express.Router();
const { register, login, getMe, getUsers, createInternalUser, deleteUser } = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.get('/users', protect, adminOnly, getUsers);
router.post('/users', protect, adminOnly, createInternalUser);
router.delete('/users/:id', protect, adminOnly, deleteUser);

module.exports = router;
