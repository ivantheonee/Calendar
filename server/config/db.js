// server/config/db.js
const mongoose = require('mongoose');



const connectDB = async () => {
  try {
    console.log('Attempting to connect with URI:', process.env.MONGO_URI);
    // Mongoose.connect returns a promise, so we await it
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1); // Exit with failure
  }
};

module.exports = connectDB;