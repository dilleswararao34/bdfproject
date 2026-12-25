// Owner: Student 1 | Syllabus Module: 8
// What this file does: Connects backend to MongoDB Atlas using Mongoose and MONGODB_URI from .env
const mongoose = require('mongoose');

async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected:', conn.connection.name);
  } catch (error) {
    console.error('MongoDB Connection Error:', error.message);
    process.exit(1);
  }
}

module.exports = connectDB;
