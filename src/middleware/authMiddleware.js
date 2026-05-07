const jwt = require('jsonwebtoken'); // د JWT کتابتون
const { secret } = require('../config/jwt'); // پټه کیلي

// د توکن تصدیق کول
const protect = (req, res, next) => {
  let token;
  // له Authorization سرلیک څخه توکن راوباسئ
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  // که توکن نشته، 401 خطا ورکړه
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
  
  try {
    const decoded = jwt.verify(token, secret); // توکن تصدیق کړه
    req.user = decoded; // د کارونکي معلومات په req.user کې خوندي کړه
    next(); // بل ته لاړ شه
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' }); // ناسم توکن
  }
};

module.exports = { protect };