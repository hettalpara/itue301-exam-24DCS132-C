require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/swiftparcel';

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`SwiftParcel API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start SwiftParcel API:', err.message);
    process.exit(1);
  }
}

startServer();
