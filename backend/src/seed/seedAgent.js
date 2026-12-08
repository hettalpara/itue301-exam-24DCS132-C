require('dotenv').config();
const dns = require('node:dns');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

if (dns.getServers().every((ip) => ip === '127.0.0.1' || ip === '::1')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const AGENT_EMAIL = 'agent@swiftparcel.in';
const AGENT_PASSWORD = 'AgentPassword123';

async function seedAgent() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not set in backend/.env');
  }

  try {
    await mongoose.connect(mongoUri);

    const existing = await User.findOne({ email: AGENT_EMAIL });
    if (existing) {
      console.log(`Agent account already exists: ${AGENT_EMAIL} (role: ${existing.role})`);
      return;
    }

    const passwordHash = await bcrypt.hash(AGENT_PASSWORD, 10);
    await User.create({
      name: 'SwiftParcel Dispatch Agent',
      email: AGENT_EMAIL,
      phone: '9876543210',
      passwordHash,
      role: 'agent',
    });

    console.log(`Created test agent account: ${AGENT_EMAIL} (role: agent)`);
  } finally {
    await mongoose.disconnect();
  }
}

seedAgent().catch((err) => {
  console.error('Failed to seed agent:', err.message);
  process.exit(1);
});
