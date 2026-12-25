// Owner: Student 1 | Syllabus Modules: 1, 8
// What this file does: Loads .env credentials, connects to MongoDB, and starts the Express server
require('dotenv').config();

const app = require('./app');
const connectDB = require('./db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
