const bcrypt = require('bcryptjs'); // د پاسورډ کوډ کولو کتابتون

// پاسورډ کوډ کوي (هش کوي)
const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10); // 10 ځله تکرار
};

// پاسورډ له هش سره پرتله کوي
const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash); // سم دی؟ true که نه false
};

module.exports = { hashPassword, comparePassword }; // دواړه صادروو