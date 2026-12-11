const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// ADMIN DASHBOARD OVERVIEW

router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const totalOrders = await Order.countDocuments();

      const totalProducts = await Product.countDocuments();

      const totalCustomers = await User.countDocuments({
        role: "user",
      });

      const salesResult = await Order.aggregate([
        {
          $group: {
            _id: null,
            totalSales: { $sum: "$total" },
          },
        },
      ]);

      const totalSales = salesResult[0]?.totalSales || 0;

      const recentOrders = await Order.find()
        .sort({ createdAt: -1 })
        .limit(5);

      // MONTHLY SALES

      const monthlySales = await Order.aggregate([
        {
          $group: {
            _id: {
              month: { $month: "$createdAt" },
              year: { $year: "$createdAt" },
            },
            sales: { $sum: "$total" },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]);

      // MONTHLY ORDERS

      const monthlyOrders = await Order.aggregate([
        {
          $group: {
            _id: {
              month: { $month: "$createdAt" },
              year: { $year: "$createdAt" },
            },
            orders: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]);


     const categorySales = await Order.aggregate([
  { $unwind: "$items" },
  {
    $lookup: {
      from: "products",
      let: { productId: "$items.id" },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: [{ $toString: "$id" }, "$$productId"]
            }
          }
        }
      ],
      as: "productDetails"
    }
  },
  { $unwind: "$productDetails" },
  {
    $group: {
      _id: "$productDetails.category",
      sales: {
        $sum: {
          $multiply: ["$items.price", "$items.quantity"]
        }
      }
    }
  }
]);

      res.status(200).json({
        success: true,
        stats: {
          totalSales,
          totalOrders,
          totalProducts,
          totalCustomers,
        },
        recentOrders,
        monthlySales,
        monthlyOrders,
        categorySales
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Dashboard data failed",
        error: error.message,
      });
    }
  }
);

// GET ALL ORDERS
router.get("/orders", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE ORDER STATUS
router.put("/orders/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Confirmed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET ALL CUSTOMERS
router.get("/customers", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const customers = await User.find(
      { role: { $ne: "admin" } }
    )
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      customers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
module.exports = router;