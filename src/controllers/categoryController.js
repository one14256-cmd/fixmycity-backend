const Category = require('../models/Category');

// ټولې کټګورۍ وګوره
const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll();
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// نوې کټګوري جوړه کړه (یوازې اډمین)
const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const category = await Category.create(name);
    res.status(201).json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// کټګوري تازه کړه (یوازې اډمین)
const updateCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const category = await Category.update(req.params.id, name);
    res.json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// کټګوري ډیلیټ کړه (یوازې اډمین)
const deleteCategory = async (req, res) => {
  try {
    await Category.delete(req.params.id);
    res.json({ message: 'Category deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };