require('dotenv').config();
const dns = require('node:dns');
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

if (dns.getServers().every((ip) => ip === '127.0.0.1' || ip === '::1')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const SAMPLE_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
];

async function seedHubs() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/swiftparcel';

  try {
    await mongoose.connect(mongoUri);
    let insertedCount = 0;

    for (const hubData of SAMPLE_HUBS) {
      const exists = await Hub.findOne({
        name: hubData.name,
        pincode: hubData.pincode,
      });

      if (!exists) {
        await Hub.create(hubData);
        insertedCount += 1;
      }
    }

    console.log(`Hub seeding complete. Inserted ${insertedCount} new hub(s).`);
  } catch (err) {
    console.error('Failed to seed hubs:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedHubs();
