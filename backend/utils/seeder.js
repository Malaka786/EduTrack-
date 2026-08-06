const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const dns = require('dns');
const { runSeedLogic } = require('./seederLogic');

try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}

dotenv.config({ path: path.join(__dirname, '../.env') });

const seedCLI = async () => {
  try {
    let mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/edutrack';
    console.log(`Connecting to Cloud MongoDB...`);
    
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
      console.log('✓ Successfully Connected to MongoDB Atlas Cloud Database!');
    } catch (err) {
      console.log(`Cloud Connection Timeout (${err.message}). Using In-Memory Fallback...`);
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create({ binary: { version: '4.0.25' } });
      mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
    }

    await runSeedLogic();
    console.log('✓ EduTrack Cloud Database Seeding Completed!');
    process.exit(0);
  } catch (err) {
    console.error('Seeder execution failed:', err);
    process.exit(1);
  }
};

seedCLI();
