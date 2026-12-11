const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('./config/db');
const Product = require('./models/Product');

// Frontend products.json file
const products = require('../src/data/products.json');

const seedProducts = async () => {
    try {
        await connectDB();

        const operations = products.map((product) => ({
            updateOne: {
                filter: { id: product.id },
                update: { $set: product },
                upsert: true
            }
        }));

        const result = await Product.bulkWrite(operations);

        console.log('Products Uploaded Successfully!');
        console.log(`Total Products: ${products.length}`);

    } catch (error) {
        console.log('Error Uploading Products:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seedProducts();


