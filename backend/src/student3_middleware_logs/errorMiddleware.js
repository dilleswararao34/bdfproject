// Owner: Student 3 | Syllabus Modules: 5, 6
// What this file does: Handles 404 routes, formats errors, and logs server errors to error.log using fs
const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '..', '..', 'logs');
const errorLogFile = path.join(logsDir, 'error.log');

if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// 404 Not Found middleware for unknown API routes
function notFound(req, res, next) {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
}

// Global error-handling middleware
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Mongoose duplicate key error (e.g. duplicate email)
  if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists.';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  }

  // Log server errors to backend/logs/error.log (Module 5 & 6)
  if (statusCode >= 500) {
    const logLine = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${err.message}\n`;
    fs.appendFile(errorLogFile, logLine, (fsErr) => {
      if (fsErr) console.error('Error writing error.log:', fsErr.message);
    });
    console.error(logLine.trim());
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = { notFound, errorHandler };
