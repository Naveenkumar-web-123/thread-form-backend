const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const authMiddleware = require('../middleware/authMiddleware');

// Create New Order
// Create New Order
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      id,
      customer,
      items,
      subtotal,
      delivery,
      total,
      payment
    } = req.body;

    const user = await require('../models/User').findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const newOrder = new Order({
      orderId: id,
      customer: {
        ...customer,
        email: user.email
      },
      items,
      subtotal,
      delivery,
      total,
      payment
    });

    const savedOrder = await newOrder.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: savedOrder
    });

  } catch (error) {
    console.log('Order Error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to place order',
      error: error.message
    });
  }
});


// Get Orders by Customer Email
// Get Logged-in User Orders
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await require('../models/User').findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const orders = await Order.find({
      'customer.email': user.email
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    console.log('Fetch Orders Error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders'
    });
  }
});

module.exports = router;