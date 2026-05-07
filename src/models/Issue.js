const { Prisma } = require('@prisma/client');
const prisma = require('../config/database');

class Issue {
  static async create({ userId, title, description, categoryId, locationName, latitude, longitude, mediaUrls }) {
    return await prisma.issue.create({
      data: {
        userId: Number(userId),
        title,
        description: description ?? null,
        categoryId: categoryId ? Number(categoryId) : null,
        locationName: locationName ?? null,
        latitude:
          latitude === undefined || latitude === null || latitude === ''
            ? null
            : new Prisma.Decimal(latitude),
        longitude:
          longitude === undefined || longitude === null || longitude === ''
            ? null
            : new Prisma.Decimal(longitude),
        mediaUrls: mediaUrls?.length ? mediaUrls : [],
        status: 'pending',
      },
    });
  }

  static async findAll(filters = {}, page = 1, limit = 10) {
    const where = {};
    if (filters.status) where.status = filters.status;
    if (filters.categoryId) where.categoryId = Number(filters.categoryId);
    if (filters.userId) where.userId = Number(filters.userId);

    const rows = await prisma.issue.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      include: {
        reporter: { select: { name: true } },
        category: { select: { name: true } },
      },
    });

    // Preserve the old API response shape expected by the frontend.
    return rows.map((i) => ({
      ...i,
      reporter_name: i.reporter?.name ?? null,
      category_name: i.category?.name ?? null,
      reporter: undefined,
      category: undefined,
    }));
  }

  static async findById(id) {
    const issue = await prisma.issue.findUnique({
      where: { id: Number(id) },
      include: {
        reporter: { select: { name: true, email: true } },
        category: { select: { name: true } },
      },
    });
    if (!issue) return null;
    return {
      ...issue,
      reporter_name: issue.reporter?.name ?? null,
      reporter_email: issue.reporter?.email ?? null,
      category_name: issue.category?.name ?? null,
      reporter: undefined,
      category: undefined,
    };
  }

  static async updateStatus(id, status, adminNote = null, publicComment = null, changedBy) {
    const issueId = Number(id);
    const changerId = changedBy === undefined || changedBy === null ? null : Number(changedBy);

    return await prisma.$transaction(async (tx) => {
      const existing = await tx.issue.findUnique({ where: { id: issueId }, select: { status: true } });
      if (!existing) throw new Error(`Report with id ${issueId} not found`);

      await tx.issue.update({
        where: { id: issueId },
        data: {
          status,
          ...(adminNote !== null && adminNote !== undefined ? { adminNote } : {}),
          ...(publicComment !== null && publicComment !== undefined ? { publicResolutionComment: publicComment } : {}),
        },
      });

      await tx.statusHistory.create({
        data: {
          issueId,
          oldStatus: existing.status,
          newStatus: status,
          changedBy: changerId,
        },
      });
      return true;
    });
  }

  static async delete(id) {
    return await prisma.issue.delete({ where: { id: Number(id) } });
  }

  static async getStats() {
    const [total, pending, inProgress, fixed] = await Promise.all([
      prisma.issue.count(),
      prisma.issue.count({ where: { status: 'pending' } }),
      prisma.issue.count({ where: { status: 'in_progress' } }),
      prisma.issue.count({ where: { status: 'fixed' } }),
    ]);
    return {
      total,
      pending,
      inProgress,
      fixed,
    };
  }
}

module.exports = Issue;