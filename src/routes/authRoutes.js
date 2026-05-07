const express = require('express');
const { register, verifyEmail, login, forgotPassword, verifyOtp, resetPassword } = require('../controllers/authController');
const {
  validateRegister,
  validateVerifyEmail,
  validateLogin,
  validateForgotPassword,
  validateVerifyOtp,
  validateResetPassword,
} = require('../middleware/validationMiddleware');
const router = express.Router();

router.post('/register', validateRegister, register);
router.post('/verify-email', validateVerifyEmail, verifyEmail);
router.post('/login', validateLogin, login);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/verify-otp', validateVerifyOtp, verifyOtp);
router.post('/reset-password', validateResetPassword, resetPassword);

module.exports = router;