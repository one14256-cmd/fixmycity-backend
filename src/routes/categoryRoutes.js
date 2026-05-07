const express = require('express');
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware'); // توکن تصدیق
const { adminOnly } = require('../middleware/adminMiddleware'); // یوازې اډمین
const { validateCategoryName } = require('../middleware/validationMiddleware');
const router = express.Router();

router.get('/', getCategories);  // ټولې کټګورۍ وګوره (عامه)
router.post('/', protect, adminOnly, validateCategoryName, createCategory);
router.put('/:id', protect, adminOnly, validateCategoryName, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory); // کټګوري ډیلیټ کړه (اډمین)

module.exports = router;