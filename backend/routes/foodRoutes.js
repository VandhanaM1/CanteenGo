
const express = require('express');
const Food = require('../models/Food');

const router = express.Router();

// Get all food items
router.get('/', async (req, res) => {
  try {
    const foods = await Food.find().sort({ createdAt: -1 });
    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a food item
router.post('/', async (req, res) => {
  try {
    const { name, price, category, image, available } = req.body;

    if (!name || price === undefined ||
        !Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        message: 'Valid food name and price are required'
      });
    }

    const food = await Food.create({
      name,
      price: Number(price),
      category,
      image,
      available
    });

    res.status(201).json(food);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a food item
router.patch('/:id', async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!food) {
      return res.status(404).json({
        message: 'Food item not found'
      });
    }

    res.json(food);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a food item
router.delete('/:id', async (req, res) => {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);

    if (!food) {
      return res.status(404).json({
        message: 'Food item not found'
      });
    }

    res.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
