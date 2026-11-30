
const mongoose = require('mongoose');


const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not configured.');
  }

  console.log('Connecting to MongoDB Atlas...');

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 15000
  });

  console.log(`MongoDB Connected: ${conn.connection.host}`);
};

module.exports = connectDB;
