const jwt = require('jsonwebtoken'); // د JWT کتابتون
const { secret, expiresIn } = require('../config/jwt'); // پټه کیلي او پای وخت

// د کارونکي لپاره نوی توکن جوړوي
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, secret, { expiresIn });
};

module.exports = generateToken; // تابع صادروو