const bcryptLib = require('bcryptjs');

const SALT_ROUNDS = 12;

async function hashPassword(password) {
  return bcryptLib.hash(password, SALT_ROUNDS);
}

async function comparePassword(password, hash) {
  return bcryptLib.compare(password, hash);
}

module.exports = { hashPassword, comparePassword };
