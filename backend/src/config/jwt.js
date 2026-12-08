const crypto = require('crypto');

// Generated fresh in memory on each server start when not supplied via environment
const runtimeJwtSecret = crypto.randomBytes(48).toString('hex');

function getJwtSecret() {
  return process.env.JWT_SECRET || runtimeJwtSecret;
}

module.exports = {
  getJwtSecret,
};

