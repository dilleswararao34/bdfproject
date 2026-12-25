// Owner: Student 2 | Syllabus Modules: 1, 3, 4
// What this file does: Defines /api/auth endpoints for register, login, admin login, and /me
const express = require('express');
const { register, login, adminLogin, getMe } = require('./authController');
const { protect } = require('../student3_middleware_logs/authMiddleware');
const { validateRegister, validateLogin } = require('../student3_middleware_logs/validateMiddleware');

const router = express.Router();

// Public routes
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/admin/login', validateLogin, adminLogin);

// Protected route (requires valid JWT token)
router.get('/me', protect, getMe);

module.exports = router;
