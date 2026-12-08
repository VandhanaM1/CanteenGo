
require('dotenv').config();
const mongoose = require('mongoose');
const Food = require('./models/Food');

const foods = [
  {
    name: 'Veg Burger',
    price: 60,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
    available: true
  },
  {
    name: 'Cheese Sandwich',
    price: 45,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500',
    available: true
  },
  {
    name: 'Cold Coffee',
    price: 40,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500',
    available: true
  },
  {
    name: 'Masala Dosa',
    price: 55,
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500',
    available: true
  },
  {
    name: 'French Fries',
    price: 50,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500',
    available: true
  },
  {
    name: 'Fresh Juice',
    price: 35,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500',
    available: true
  }
];

async function seedFoods() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected!');

    for (const food of foods) {
      await Food.updateOne(
        { name: food.name },
        { $set: food },
        { upsert: true }
      );
    }

    console.log('All 6 food items with images added successfully!');
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedFoods();
