const crypto = require('crypto');

function generateApiKey(environment = 'production') {
  const prefix = environment === 'production' ? 'sk_live_' : 'sk_test_';
  const random = crypto.randomBytes(24).toString('base64url');
  const rawKey = `${prefix}${random}`;
  const suffix = rawKey.slice(-4).toUpperCase();
  return { rawKey, prefix, suffix };
}

function hashApiKey(rawKey) {
  return crypto.createHash('sha256').update(rawKey).digest('hex');
}

function maskApiKey(prefix, suffix) {
  return `${prefix}••••••••••${suffix}`;
}

module.exports = { generateApiKey, hashApiKey, maskApiKey };
