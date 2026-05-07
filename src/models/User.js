const prisma = require('../config/database');

class User {
  static async create({ name, email, passwordHash, role = 'citizen' }) {
    return await prisma.user.create({
      data: { name, email, passwordHash, role },
      select: { id: true, name: true, email: true, role: true, isVerified: true },
    });
  }

  static async findByEmail(email) {
    return await prisma.user.findUnique({ where: { email } });
  }

  static async findById(id) {
    return await prisma.user.findUnique({
      where: { id: Number(id) },
      select: { id: true, name: true, email: true, role: true, isVerified: true, createdAt: true, profileInfo: true },
    });
  }

  static async updateVerification(email, code) {
    await prisma.user.update({ where: { email }, data: { verificationCode: code } });
  }

  static async verifyEmail(email) {
    await prisma.user.update({ where: { email }, data: { isVerified: true, verificationCode: null } });
  }

  static async setResetToken(email, token, expires) {
    await prisma.user.update({
      where: { email },
      data: { resetToken: token, resetExpires: expires instanceof Date ? expires : new Date(expires) },
    });
  }

  static async findByResetToken(token) {
    return await prisma.user.findFirst({
      where: { resetToken: token, resetExpires: { gt: new Date() } },
    });
  }

  static async updatePassword(userId, newHash) {
    await prisma.user.update({
      where: { id: Number(userId) },
      data: { passwordHash: newHash, resetToken: null, resetExpires: null },
    });
  }

  static async updateProfile(userId, { name, profileInfo }) {
    return await prisma.user.update({
      where: { id: Number(userId) },
      data: { name, profileInfo },
      select: { id: true, name: true, email: true, profileInfo: true },
    });
  }
}

module.exports = User;