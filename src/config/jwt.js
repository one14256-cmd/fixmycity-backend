// د JWT توکن تنظیمات
module.exports = {
  secret: process.env.JWT_SECRET,        // پټه کیلي (د .env څخه)
  expiresIn: '7d',                       // د توکن پای نیټه (7 ورځې)
};