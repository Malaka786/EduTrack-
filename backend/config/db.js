const mongoose = require('mongoose');
const dns = require('dns');

// Resolve MongoDB SRV records via public DNS resolvers
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}

let mongoServer;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/edutrack';
    console.log(`Connecting to MongoDB Database...`);
    const conn = await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 8000 });
    console.log(`✓ Live MongoDB Connected: ${conn.connection.host}`);
    
    // Auto-seed if database is newly connected and empty
    const User = require('../models/User');
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount === 0) {
      console.log('Database empty. Seeding initial records to cloud database...');
      const { runSeedLogic } = require('../utils/seederLogic');
      await runSeedLogic();
    }
  } catch (error) {
    console.log(`MongoDB Primary Connection Failed (${error.message}). Initializing In-Memory Fallback...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create({ binary: { version: '4.0.25' } });
      const uri = mongoServer.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`✓ Embedded In-Memory MongoDB Connected: ${conn.connection.host}`);
      
      const { runSeedLogic } = require('../utils/seederLogic');
      await runSeedLogic();
    } catch (memErr) {
      console.error(`MongoDB Connection Fatal Error: ${memErr.message}`);
    }
  }
};

module.exports = connectDB;
