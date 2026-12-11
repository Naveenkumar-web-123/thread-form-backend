const express = require('express');
const router = express.Router();

const Product = require('../models/Product');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// GET ALL PRODUCTS - PUBLIC
router.get('/', async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// GET SINGLE PRODUCT - PUBLIC
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findOne({
            id: Number(req.params.id)
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ADD PRODUCT - ADMIN ONLY
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const product = new Product(req.body);

        await product.save();

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});


// UPDATE PRODUCT - ADMIN ONLY
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const product = await Product.findOneAndUpdate(
            { id: Number(req.params.id) },
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});


// DELETE PRODUCT - ADMIN ONLY
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({
            id: Number(req.params.id)
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;