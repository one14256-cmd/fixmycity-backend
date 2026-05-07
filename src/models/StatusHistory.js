const prisma = require('../config/database');

class StatusHistory {
  static async findByIssueId(issueId) {
    const rows = await prisma.statusHistory.findMany({
      where: { issueId: Number(issueId) },
      orderBy: { createdAt: 'asc' },
      include: { changer: { select: { name: true } } },
    });

    // Preserve old response shape.
    return rows.map((r) => ({
      ...r,
      changed_by_name: r.changer?.name ?? null,
      changer: undefined,
    }));
  }
}

module.exports = StatusHistory;