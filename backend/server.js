
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');

const foodRoutes = require('./routes/foodRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to CanteenGo Backend!',
    status: 'Server is running successfully'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'CanteenGo API is working!'
  });
});

app.use('/api/foods', foodRoutes);
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`CanteenGo server running on port ${PORT}`);
  });
};

startServer();
