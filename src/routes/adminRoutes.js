const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly, superAdminOnly } = require('../middleware/adminMiddleware');
const { validateUpdateIssueStatus, validateCreateAdmin } = require('../middleware/validationMiddleware');
const {
  getDashboardStats,
  getAllReports,
  updateIssueStatus,
  deleteIssue,
  getAllUsers,
  createAdmin,
  getAdmins,
  deleteAdmin,
} = require('../controllers/adminController');

const router = express.Router();

// ټولو اډمین پتو ته protect او adminOnly (عادي اډمین هم لاسرسی لري)
router.use(protect, adminOnly);

// دا routes عادي اډمین ته هم اجازه لري
router.get('/dashboard', getDashboardStats);
router.get('/reports', getAllReports);
router.patch('/reports/:id/status', validateUpdateIssueStatus, updateIssueStatus);
router.delete('/reports/:id', deleteIssue);
router.get('/users', getAllUsers);
router.get('/admins', getAdmins);

// دا routes یوازې سوپر اډمین ته اجازه لري
router.post('/admins', superAdminOnly, validateCreateAdmin, createAdmin);
router.delete('/admins/:id', superAdminOnly, deleteAdmin);

module.exports = router;