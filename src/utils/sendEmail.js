const transporter = require('../config/email'); // د برېښنالیک لیږونکی راوړو

const sendEmail = async (to, subject, html) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER, // له دې برېښنالیک څخه
    to,                           // دې برېښنالیک ته
    subject,                      // دې سرلیک سره
    html,                         // دې متن سره (HTML)
  });
};

module.exports = sendEmail; // تابع صادروو