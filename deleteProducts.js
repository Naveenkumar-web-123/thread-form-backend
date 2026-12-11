require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');

const deleteProducts = async () => {
    try {
        await connectDB();

        const result = await Product.deleteMany({});

        console.log(`${result.deletedCount} Products Deleted Successfully!`);

    } catch (error) {
        console.log('Delete Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

deleteProducts();