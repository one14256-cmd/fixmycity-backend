
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

// Gmail Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS,
  },
  // دا برخه اضافه شوې ده (مهمه!)
  tls: {
    rejectUnauthorized: false
  }
});

module.exports = transporter;























// const nodemailer = require('nodemailer'); // د برېښنالیک کتابتون
// const dotenv = require('dotenv');

// dotenv.config(); // د .env فایل ولولئ

// // د برېښنالیک لیږونکی جوړ کړئ (د Gmail لپاره)
// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,        // ستاسو برېښنالیک
//     // Prefer Gmail app password if provided
//     pass: process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS,
//   },
// });

// module.exports = transporter; // لیږونکی صادروو