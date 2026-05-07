const Issue = require('../models/Issue');
const User = require('../models/User');
const prisma = require('../config/database');
const { hashPassword } = require('../utils/hashPassword');

// د ډشبورډ احصایې
const getDashboardStats = async (req, res) => {
  try {
    const stats = await Issue.getStats();
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { issues: true } } },
    });
    stats.categoryDistribution = categories.map((c) => ({ name: c.name, count: c._count.issues }));
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// د ټولو راپورونو لیست
const getAllReports = async (req, res) => {
  try {
    const { status, category, search, page = 1, limit = 10 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (category) where.categoryId = Number(category);
    if (search) {
      where.OR = [
        { title: { contains: String(search) } },
        { description: { contains: String(search) } },
      ];
    }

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

    res.json(
      rows.map((i) => ({
        id: i.id,
        title: i.title,
        location_name: i.locationName ?? null,
        status: i.status,
        created_at: i.createdAt,
        user_name: i.reporter?.name ?? null,
        category_name: i.category?.name ?? null,
        thumbnail: Array.isArray(i.mediaUrls) ? i.mediaUrls[0] ?? null : null,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// د راپور حالت تازه کول
const updateIssueStatus = async (req, res) => {
  try {
    const { status, adminNote, publicComment } = req.body;
    await Issue.updateStatus(req.params.id, status, adminNote, publicComment, req.user.id);
    res.json({ message: 'Status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// راپور حذف کول
const deleteIssue = async (req, res) => {
  try {
    await Issue.delete(req.params.id);
    res.json({ message: 'Issue deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// د ټولو کارونکو لیست
const getAllUsers = async (req, res) => {
  try {
    const rows = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, role: true, isVerified: true, createdAt: true },
    });
    res.json(rows.map((u) => ({ ...u, is_verified: u.isVerified, created_at: u.createdAt })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// نوی اډمین جوړول (یوازې سوپر اډمین ته اجازه)
const createAdmin = async (req, res) => {
  try {
    const { name, email, password, role = 'admin' } = req.body;
    const existing = await User.findByEmail(email);
    if (existing) return res.status(400).json({ message: 'Email already exists' });
    const passwordHash = await hashPassword(password);
    const newAdmin = await User.create({ name, email, passwordHash, role });
    res.status(201).json(newAdmin);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// د ټولو اډمینانو لیست
const getAdmins = async (req, res) => {
  try {
    const rows = await prisma.user.findMany({
      where: { role: { in: ['admin', 'super_admin'] } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    res.json(rows.map((u) => ({ ...u, created_at: u.createdAt })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// اډمین حذف کول (یوازې سوپر اډمین ته اجازه)
const deleteAdmin = async (req, res) => {
  try {
    await prisma.user.deleteMany({
      where: { id: Number(req.params.id), role: { not: 'super_admin' } },
    });
    res.json({ message: 'Admin deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getDashboardStats,
  getAllReports,
  updateIssueStatus,
  deleteIssue,
  getAllUsers,
  createAdmin,
  getAdmins,
  deleteAdmin,
};