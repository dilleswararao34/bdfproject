// Owner: Student 3 | Syllabus Module: 3
// What this file does: Validates request body inputs and MongoDB ObjectId route parameters
const mongoose = require('mongoose');

function validateRegister(req, res, next) {
  const { name, roll, email, password } = req.body;

  if (!name || !roll || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, roll number, email, and password are required.',
    });
  }

  if (!email.includes('@')) {
    return res.status(400).json({
      success: false,
      message: 'Please enter a valid email address.',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
    });
  }

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.',
    });
  }

  next();
}

function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format.',
    });
  }

  next();
}

module.exports = { validateRegister, validateLogin, validateObjectId };
