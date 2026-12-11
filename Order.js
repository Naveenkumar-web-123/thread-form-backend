const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
    },

    customer: {
      name: {
        type: String,
        required: true,
      },
      email: {
        type: String,
        required: true,
      },
      phone: {
        type: String,
        required: true,
      },
      address: {
        type: String,
        required: true,
      },
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      pincode: {
        type: String,
        required: true,
      },
    },

    items: [
      {
        id: {
          type: String,
          required: true,
        },
        name: String,
        image: String,
        price: Number,
        quantity: Number,
        selectsize: String,
      },
    ],

    subtotal: {
      type: Number,
      required: true,
    },

    delivery: {
      type: Number,
      required: true,
    },

    total: {
      type: Number,
      required: true,
    },

    payment: {
      type: String,
      required: true,
      enum: ["cod", "upi", "card"],
    },

    status: {
      type: String,
      default: "Confirmed",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", orderSchema);
