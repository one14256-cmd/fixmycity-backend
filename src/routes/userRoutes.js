const express = require('express');
const { protect } = require('../middleware/authMiddleware'); // توکن تصدیق
const { getProfile, updateProfile, changePassword } = require('../controllers/userController');
const { getMyIssues } = require('../controllers/issueController');
const { validateUpdateProfile, validateChangePassword } = require('../middleware/validationMiddleware');
const router = express.Router();

router.get('/me', protect, getProfile);        // خپل پروفایل وګوره
router.put('/me', protect, validateUpdateProfile, updateProfile);
router.put('/me/password', protect, validateChangePassword, changePassword);
router.get('/me/issues', protect, getMyIssues);      // خپل راپورونه وګوره

module.exports = router;