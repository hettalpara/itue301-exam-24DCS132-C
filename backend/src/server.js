require('dotenv').config();
const dns = require('node:dns');
const mongoose = require('mongoose');
const app = require('./app');
require('./listeners/notificationListener');

if (dns.getServers().every((ip) => ip === '127.0.0.1' || ip === '::1')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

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
