const dotenv = require('dotenv'); // د .env لوستونکی
dotenv.config(); // .env ولولئ (must happen before app imports)

const app = require('./src/app'); // اپلیکیشن راوړو

const PORT = process.env.PORT || 5001; // پورټ وټاکئ

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`); // سرور پیل شو
});