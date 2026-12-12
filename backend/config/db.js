const mongoose = require('mongoose');

module.exports = async function connectDB() {
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
    console.log('MongoDB connected:', mongoose.connection.host);
  } catch (err) {
    console.error(`\nCould not connect to MongoDB: ${err.message}\n`);
    console.error('  - Local MongoDB: make sure the MongoDB service is running (mongod).');
    console.error('  - MongoDB Atlas: check the username/password in MONGO_URI and add your IP under Network Access.');
    console.error('  - Check MONGO_URI in backend/.env has no extra spaces or quotes.\n');
    throw err;
  }
};
