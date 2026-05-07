const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/hashPassword');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');

// نوی کارونکی ثبت کړه
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    // که کارونکی له مخکې شتون لري، خطا ورکړه
    const existingUser = await User.findByEmail(email);
    if (existingUser) return res.status(400).json({ message: 'User already exists' });
    
    const passwordHash = await hashPassword(password);
    const user = await User.create({ name, email, passwordHash, role: 'citizen' });
    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6 عددي کوډ
    await User.updateVerification(email, code);

    let emailSent = false;
    // که برېښنالیک تنظیم شوی وي، یې واستوه
    if (process.env.EMAIL_USER && process.env.EMAIL_USER !== '') {
      try {
        await sendEmail(email, 'Verify your email', `<h3>Your verification code is: ${code}</h3>`);
        emailSent = true;
      } catch (emailErr) {
        console.error('Email sending failed:', emailErr.message);
      }
    }

    if (emailSent) {
      res.status(201).json({ message: 'User created. Please verify email.', userId: user.id });
    } else {
      // که برېښنالیک واستول نشي، اتوماتيک تایید یې کړه
      await User.verifyEmail(email);
      const token = generateToken(user.id, user.role);
      res.status(201).json({
        message: 'User created successfully (auto-verified)',
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// برېښنالیک تایید کړه
const verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;
    const user = await User.findByEmail(email);
    if (!user || user.verificationCode !== code) {
      return res.status(400).json({ message: 'Invalid code' });
    }
    await User.verifyEmail(email);
    const token = generateToken(user.id, user.role);
    res.json({ message: 'Email verified', token });
  } catch (err) {
    console.error(`[auth.verifyEmail] reqId=${req.id}`, err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ننوځه
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmail(email);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    
    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
    
    // که برېښنالیک تایید شوی نه وي او برېښنالیک تنظیم شوی وي، نو بنده کړه
    if (!user.isVerified && process.env.EMAIL_USER && process.env.EMAIL_USER !== '') {
      return res.status(401).json({ message: 'Please verify your email first' });
    }
    
    const token = generateToken(user.id, user.role);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(`[auth.login] reqId=${req.id}`, err);
    res.status(500).json({ message: 'Server error' });
  }
};

// د هیر شوي رمز لپاره توکن واستوه
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findByEmail(email);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // OTP (6 digits) for password reset
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await User.setResetToken(email, otp, expires);

    // For now: show OTP in backend console (as requested)
    console.log(`[auth.forgotPassword] OTP for ${email}: ${otp} (expires in 10m)`);

    // If email is configured, also send it.
    if (process.env.EMAIL_USER && process.env.EMAIL_USER !== '') {
      try {
        await sendEmail(email, 'Reset Password OTP', `<h3>Your OTP is: ${otp}</h3>`);
      } catch (emailErr) {
        console.error('[auth.forgotPassword] Email sending failed:', emailErr.message);
      }
    }

    res.json({ message: 'OTP generated' });
  } catch (err) {
    console.error(`[auth.forgotPassword] reqId=${req.id}`, err);
    res.status(500).json({ message: 'Server error' });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findByEmail(email);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.resetToken || !user.resetExpires) {
      return res.status(400).json({ message: 'No OTP requested' });
    }
    if (new Date(user.resetExpires).getTime() <= Date.now()) {
      return res.status(400).json({ message: 'OTP expired' });
    }
    if (user.resetToken !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    res.json({ message: 'OTP verified' });
  } catch (err) {
    console.error(`[auth.verifyOtp] reqId=${req.id}`, err);
    res.status(500).json({ message: 'Server error' });
  }
};

// د توکن په مرسته نوی رمز خوندي کړه
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findByEmail(email);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.resetToken || !user.resetExpires) {
      return res.status(400).json({ message: 'No OTP requested' });
    }
    if (new Date(user.resetExpires).getTime() <= Date.now()) {
      return res.status(400).json({ message: 'OTP expired' });
    }
    if (user.resetToken !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    
    const newHash = await hashPassword(newPassword);
    await User.updatePassword(user.id, newHash);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error(`[auth.resetPassword] reqId=${req.id}`, err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  register,
  verifyEmail,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
};