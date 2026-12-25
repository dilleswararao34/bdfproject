// Owner: Student 3 | Syllabus Modules: 5, 6
// What this file does: Custom middleware that logs every request using Node.js fs.appendFile
const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '..', '..', 'logs');
const requestLogFile = path.join(logsDir, 'requests.log');

// Ensure logs folder exists
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Logs every incoming HTTP request to console and requests.log file
function requestLogger(req, res, next) {
  const time = new Date().toISOString();
  const line = `[${time}] ${req.method} ${req.originalUrl}\n`;

  console.log(line.trim());

  // Asynchronous file append using fs module (non-blocking)
  fs.appendFile(requestLogFile, line, (err) => {
    if (err) {
      console.error('Failed to write request log:', err.message);
    }
  });

  next();
}

module.exports = requestLogger;
