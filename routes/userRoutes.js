const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware/authMiddleware");

// User Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, address, city, state, pincode } =
      req.body;

    // Check empty fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      address,
      city,
      state,
      pincode,
    });

    const savedUser = await newUser.save();

    res.status(201).json({
      success: true,
      message: "Registration successful!",
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
      },
    });
  } catch (error) {
    console.log("Register Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
});

// User Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found. Please register first.",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT Token
    const token = jwt.sign(
      { id: user._id,
       role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        city: user.city,
        state: user.state,
        pincode: user.pincode,
        role: user.role
      },
    });
  } catch (error) {
    console.log("Login Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
});



// Update User Profile
router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const { name, phone, address, city, state, pincode } = req.body;

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            {
                $set: {
                    name,
                    phone,
                    address,
                    city,
                    state,
                    pincode
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully!',
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone,
                address: updatedUser.address,
                city: updatedUser.city,
                state: updatedUser.state,
                pincode: updatedUser.pincode
            }
        });

    } catch (error) {
        console.log('Profile Update Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Profile update failed'
        });
    }
});



// Update Saved Addresses
router.put('/address', authMiddleware, async (req, res) => {
    try {
        const { addresses } = req.body;

        if (!Array.isArray(addresses)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid address data'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            {
                $set: {
                    addresses: addresses
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).select('-password');

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Addresses updated successfully!',
            user: updatedUser
        });

    } catch (error) {
        console.log('Address Update Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Address update failed'
        });
    }
});



// Change Password
router.put('/change-password', authMiddleware, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: 'Please fill all fields.'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                message: 'Password must contain at least 6 characters.'
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found.'
            });
        }

        // Verify Current Password
        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Current password is incorrect.'
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: 'New password must be different.'
            });
        }

        // Hash New Password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;

        await user.save();

        res.status(200).json({
            message: 'Password changed successfully!'
        });

    } catch (error) {
        console.log('Change Password Error:', error);

        res.status(500).json({
            message: 'Password update failed.'
        });
    }
});


module.exports = router;
