const mongoose=require("mongoose")

const productSchema= new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    slug: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    subcategory: {
        type: String
    },
    type: {
        type: String
    },
    price: {
        type: Number,
        required: true
    },
    originalPrice: {
        type: Number
    },
    currency: {
        type: String,
        default: 'INR'
    },
    image: {
        type: String
    },
    badge: {
        type: String
    },
    rating: {
        type: Number
    },
    reviews: {
        type: Number
    },
    isNew: {
        type: Boolean,
        default: false
    },
    isBestSeller: {
        type: Boolean,
        default: false
    },
    colors: {
        type: [String]
    },
    sizes: {
        type: [String]
    },
    inStock: {
        type: Boolean,
        default: true
    }
})


const Product = mongoose.model('Product', productSchema)

module.exports = Product