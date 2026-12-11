const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
},
    phone: {
        type: String,
        default: ''
    },
    address: {
        type: String,
        default: ''
    },
    city: {
        type: String,
        default: ''
    },
    state: {
        type: String,
        default: ''
    },
    pincode: {
        type: String,
        default: ''
    },

   addresses: [
    {
        name: {
            type: String,
            default: ''
        },
        phone: {
            type: String,
            default: ''
        },
        address: {
            type: String,
            default: ''
        },
        state: {
            type: String,
            default: ''
        },
        city: {
            type: String,
            default: ''
        },
        pincode: {
            type: String,
            default: ''
        },
        type: {
            type: String,
            default: 'Home'
        },
        isDefault: {
            type: Boolean,
            default: false
        }
    }
] ,
   // Cart
cart: [
    {
        productId: {
            type: Number,
            required: true
        },
        quantity: {
            type: Number,
            default: 1
        },
        selectsize: {
            type: String,
            default: ''
        }
    }
],

// Wishlist
wishlist: [
    {
        productId: {
            type: Number,
            required: true
        }
    }
]
    
}, { timestamps: true });

const User = mongoose.model('User', userSchema);



module.exports = User;