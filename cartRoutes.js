const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");

// Get User Cart
router.get("/", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const cartProducts = await Promise.all(
            user.cart.map(async (item) => {
                const product = await Product.findOne({
                    id: item.productId
                });

                if (!product) return null;

                return {
                    ...product.toObject(),
                    quantity: item.quantity,
                    selectsize: item.selectsize
                };
            })
        );

        res.status(200).json({
            success: true,
            cart: cartProducts.filter(Boolean)
        });

    } catch (error) {
        console.log("Get Cart Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch cart"
        });
    }
});


// Add Product to Cart
router.post("/add", authMiddleware, async (req, res) => {
    try {
        const { productId, quantity, selectsize } = req.body;

        if (!productId || !quantity || quantity < 1 || !selectsize) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart product data"
            });
        }

        const product = await Product.findOne({ id: productId });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const user = await User.findById(req.user.id);

        const existingItem = user.cart.find(
            (item) =>
                item.productId === Number(productId) &&
                item.selectsize === selectsize
        );

        if (existingItem) {
            existingItem.quantity += Number(quantity);
        } else {
            user.cart.push({
                productId: Number(productId),
                quantity: Number(quantity),
                selectsize
            });
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            cart: user.cart
        });

    } catch (error) {
        console.log("Add Cart Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add product"
        });
    }
});


// Update Cart Quantity
router.put("/update", authMiddleware, async (req, res) => {
    try {
        const { productId, quantity, selectsize } = req.body;

        if (!productId || !selectsize || !Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid quantity"
            });
        }

        const user = await User.findById(req.user.id);

        const item = user.cart.find(
            (item) =>
                item.productId === Number(productId) &&
                item.selectsize === selectsize
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        item.quantity = Number(quantity);

        await user.save();

        res.status(200).json({
            success: true,
            message: "Cart quantity updated"
        });

    } catch (error) {
        console.log("Update Cart Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update cart"
        });
    }
});


// Remove Cart Product
router.delete("/remove", authMiddleware, async (req, res) => {
    try {
        const { productId, selectsize } = req.body;

        const user = await User.findById(req.user.id);

        user.cart = user.cart.filter(
            (item) =>
                !(
                    item.productId === Number(productId) &&
                    item.selectsize === selectsize
                )
        );

        await user.save();

        res.status(200).json({
            success: true,
            message: "Product removed from cart"
        });

    } catch (error) {
        console.log("Remove Cart Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to remove product"
        });
    }
});


// Clear Cart
router.delete("/clear", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        user.cart = [];

        await user.save();

        res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });

    } catch (error) {
        console.log("Clear Cart Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to clear cart"
        });
    }
});

module.exports = router;