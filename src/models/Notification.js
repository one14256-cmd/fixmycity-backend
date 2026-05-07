const prisma = require('../config/database');

class Notification {
  static async create({ userId, title, message, issueId = null }) {
    return await prisma.notification.create({
      data: {
        userId: Number(userId),
        title: title ?? null,
        message: message ?? null,
        issueId: issueId ? Number(issueId) : null,
        isRead: false,
      },
    });
  }

  static async findByUser(userId) {
    return await prisma.notification.findMany({
      where: { userId: Number(userId) },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async markAsRead(id, userId) {
    await prisma.notification.updateMany({
      where: { id: Number(id), userId: Number(userId) },
      data: { isRead: true },
    });
  }
}

module.exports = Notification;