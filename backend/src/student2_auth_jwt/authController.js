// Owner: Student 2 | Syllabus Modules: 4, 10
// What this file does: Handles register, login, adminLogin, bcrypt password hashing, and getMe
const bcrypt = require('bcryptjs');
const User = require('./userModel');
const generateToken = require('./generateToken');

// POST /api/auth/register — Register a new student
async function register(req, res, next) {
  try {
    const { name, roll, email, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered.',
      });
    }

    // Hash password with bcrypt (salt rounds = 10) before saving to MongoDB
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      roll,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'student', // Always student on public registration
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please login.',
      user: {
        _id: user._id,
        name: user.name,
        roll: user.roll,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login — Student Login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Explicitly include password hash using .select('+password')
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || user.role !== 'student') {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Compare entered password with stored bcrypt hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        _id: user._id,
        name: user.name,
        roll: user.roll,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/admin/login — Admin Login
async function adminLogin(req, res, next) {
  try {
    const { email, password } = req.body;

    const admin = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials.',
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials.',
      });
    }

    const token = generateToken(admin);

    res.status(200).json({
      success: true,
      message: 'Admin login successful.',
      token,
      user: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/me — Get currently logged-in user (requires protect middleware)
function getMe(req, res) {
  res.status(200).json({
    success: true,
    user: req.user,
  });
}

module.exports = {
  register,
  login,
  adminLogin,
  getMe,
};
