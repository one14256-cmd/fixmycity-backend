const Issue = require('../models/Issue');
const StatusHistory = require('../models/StatusHistory');
const prisma = require('../config/database');

// نوی راپور جوړ کړه
const createIssue = async (req, res) => {
  try {
    const { title, description, categoryId, locationName, latitude, longitude } = req.body;
    const userId = req.user.id; // د ننوتلي کارونکي ID
    const mediaUrls = [];

    // If files exist, store local URLs (served from /uploads).
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        mediaUrls.push(`/uploads/issues/${file.filename}`);
      }
    }

    // Support categoryId being either an integer id or a category name string.
    let resolvedCategoryId = undefined;
    if (typeof categoryId === 'number' && Number.isFinite(categoryId)) {
      resolvedCategoryId = categoryId;
    } else if (typeof categoryId === 'string' && categoryId.trim()) {
      const name = categoryId.trim();
      const existing = await prisma.category.findFirst({
        where: { name: { equals: name, mode: 'insensitive' } },
        select: { id: true },
      });
      if (existing) {
        resolvedCategoryId = existing.id;
      } else {
        const created = await prisma.category.create({ data: { name }, select: { id: true } });
        resolvedCategoryId = created.id;
      }
    }

    const issue = await Issue.create({
      userId,
      title,
      description,
      categoryId: resolvedCategoryId,
      locationName,
      latitude,
      longitude,
      mediaUrls,
    });
    res.status(201).json(issue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// ټول راپورونه وګوره (د فلټر سره)
const getIssues = async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const filters = {};
    if (status) filters.status = status;
    if (category) filters.categoryId = category;
    const issues = await Issue.findAll(filters, parseInt(page), parseInt(limit));
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// د یو راپور تفصیل وګوره (د تاریخچې سره)
const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    const history = await StatusHistory.findByIssueId(req.params.id);
    res.json({ ...issue, history }); // راپور + تاریخچه
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// راپور حذف کول (خپل راپور یا اډمین)
const deleteIssue = async (req, res) => {
  try {
    const issueId = Number(req.params.id);
    const existing = await prisma.issue.findUnique({
      where: { id: issueId },
      select: { id: true, userId: true },
    });
    if (!existing) return res.status(404).json({ message: 'Issue not found' });

    const isAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'super_admin');
    const isOwner = req.user && Number(req.user.id) === Number(existing.userId);
    if (!isAdmin && !isOwner) return res.status(403).json({ message: 'Not allowed' });

    await Issue.delete(existing.id);
    res.json({ message: 'Issue deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// یوازې خپل راپورونه وګوره
const getMyIssues = async (req, res) => {
  try {
    const issues = await Issue.findAll({ userId: req.user.id });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createIssue, getIssues, getIssueById, deleteIssue, getMyIssues };