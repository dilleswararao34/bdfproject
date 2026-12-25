// Owner: Student 3 | Syllabus Modules: 4, 5
// What this file does: Verifies JWT tokens (protect) and enforces Role-Based Access Control (authorize)
const jwt = require('jsonwebtoken');
const User = require('../student2_auth_jwt/userModel');

// Authentication middleware: verifies the JWT token from Authorization header
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user in MongoDB (password is excluded by schema select: false)
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found for this token.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.',
    });
  }
}

// Authorization middleware: checks if req.user.role is allowed
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You do not have permission to access this route.',
      });
    }
    next();
  };
}

module.exports = { protect, authorize };
