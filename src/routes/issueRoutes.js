const express = require('express');
const { createIssue, getIssues, getIssueById, deleteIssue } = require('../controllers/issueController');
const { protect } = require('../middleware/authMiddleware'); // توکن تصدیق
const upload = require('../middleware/uploadMiddleware'); // د فایل پورته کول
const { validateCreateIssue } = require('../middleware/validationMiddleware');
const router = express.Router();

router.route('/')
  .get(getIssues)  // ټول راپورونه وګوره (عامه)
  .post(protect, upload.array('media', 5), validateCreateIssue, createIssue);

router.get('/:id', getIssueById); // یو راپور وګوره
router.delete('/:id', protect, deleteIssue); // راپور حذف کړه (خپل یا اډمین)

module.exports = router;