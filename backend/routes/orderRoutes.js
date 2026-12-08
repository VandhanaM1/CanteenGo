
const express = require('express');
const Order = require('../models/Order');
const Food = require('../models/Food');

const router = express.Router();

// Place an order
router.post('/', async (req, res) => {
  try {
    const { studentName, rollNumber, pickupTime, items } = req.body;

    if (!studentName || !rollNumber || !pickupTime ||
        !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: 'Please provide student details and order items'
      });
    }

    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const food = await Food.findById(item.foodId);
      const quantity = Number(item.quantity);

      if (!food || !food.available) {
        return res.status(400).json({
          message: 'A selected food item is unavailable'
        });
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: 'Invalid item quantity'
        });
      }

      verifiedItems.push({
        foodId: food._id,
        name: food.name,
        price: food.price,
        quantity
      });

      totalAmount += food.price * quantity;
    }

    const order = await Order.create({
      studentName,
      rollNumber,
      pickupTime,
      items: verifiedItems,
      totalAmount
    });

    res.status(201).json({
      message: 'Order placed successfully',
      order
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get all orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get one order
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: 'Order not found'
      });
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      'Pending',
      'Preparing',
      'Ready',
      'Collected'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid order status'
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        message: 'Order not found'
      });
    }

    res.json({
      message: 'Order status updated',
      order
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
