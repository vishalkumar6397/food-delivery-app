
import mongoose from "mongoose";

// Order Item Schema
const orderItemSchema = new mongoose.Schema(
    {
        foodId: {
            type: String,
            required: true
        },

        name: {
            type: String,
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        image: {
            type: String,
            default: ""
        }
    }
);

// Order Schema
const orderSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
            index: true
        },

        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: items => items.length > 0,
                message: "Order must contain at least one item"
            }
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        address: {
            firstName: { type: String, required: true },
            lastName: { type: String, required: true },
            email: { type: String, required: true },
            street: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            zipcode: { type: String, required: true },
            country: { type: String, required: true },
            phone: { type: String, required: true }
        },

        status: {
            type: String,
            enum: [
                "Food Processing",
                "Out for Delivery",
                "Delivered"
            ],
            default: "Food Processing"
        },

        // Payment Information
        payment: {
            type: Boolean,
            default: false
        },

        // Payment Method
        paymentMethod: {
            type: String,
            enum: ["COD", "Online"],
            default: "COD"
        },

        // Razorpay Order ID
        razorpayOrderId: {
            type: String,
            default: null
        },

        // Razorpay Payment ID
        razorpayPaymentId: {
            type: String,
            default: null
        },

        // Payment Status
        paymentStatus: {
            type: String,
            enum: ["Pending", "Paid", "Failed"],
            default: "Pending"
        }
    },
    {
        timestamps: true
    }
);

const orderModel =
    mongoose.models.order ||
    mongoose.model("order", orderSchema);

export default orderModel;
