const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/hashPassword');
const prisma = require('../config/database');

// خپل پروفایل وګوره
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// پروفایل تازه کړه (نوم او شخصي معلومات)
const updateProfile = async (req, res) => {
  try {
    const { name, profileInfo } = req.body;
    const updated = await User.updateProfile(req.user.id, { name, profileInfo });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// رمز بدل کړه
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const existing = await prisma.user.findUnique({
      where: { id: Number(req.user.id) },
      select: { passwordHash: true },
    });
    if (!existing) return res.status(404).json({ message: 'User not found' });

    const isMatch = await comparePassword(currentPassword, existing.passwordHash);
    if (!isMatch) return res.status(401).json({ message: 'Current password is incorrect' });
    const newHash = await hashPassword(newPassword);
    await prisma.user.update({ where: { id: Number(req.user.id) }, data: { passwordHash: newHash } });
    res.json({ message: 'Password updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getProfile, updateProfile, changePassword };