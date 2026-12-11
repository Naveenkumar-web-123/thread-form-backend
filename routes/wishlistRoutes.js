const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");

// Get Wishlist
router.get("/", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const wishlistProducts = await Promise.all(
            user.wishlist.map(async (item) => {
                const product = await Product.findOne({
                    id: item.productId
                });

                return product ? product.toObject() : null;
            })
        );

        res.status(200).json({
            success: true,
            wishlist: wishlistProducts.filter(Boolean)
        });

    } catch (error) {
        console.log("Get Wishlist Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to fetch wishlist"
        });
    }
});


// Add Wishlist
router.post("/add", authMiddleware, async (req, res) => {
    try {
        const { productId } = req.body;

        const product = await Product.findOne({ id: productId });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const alreadyExists = user.wishlist.some(
            item => item.productId === Number(productId)
        );

        if (!alreadyExists) {
            user.wishlist.push({
                productId: Number(productId)
            });
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "Product added to wishlist"
        });

    } catch (error) {
        console.log("Add Wishlist Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add wishlist"
        });
    }
});


// Remove Wishlist
router.delete("/remove/:productId", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.wishlist = user.wishlist.filter(
            item => item.productId !== Number(req.params.productId)
        );

        await user.save();

        res.status(200).json({
            success: true,
            message: "Product removed from wishlist"
        });

    } catch (error) {
        console.log("Remove Wishlist Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to remove wishlist"
        });
    }
});

module.exports = router;