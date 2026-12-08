
import mongoose from "mongoose";
import crypto from "crypto";
import Razorpay from "razorpay";

import orderModel from "../models/orderModel.js";
import foodModel from "../models/foodModels.js";

// Razorpay Configuration
const getRazorpay = () => {
    if (
        !process.env.RAZORPAY_KEY_ID ||
        !process.env.RAZORPAY_KEY_SECRET
    ) {
        throw new Error("Razorpay keys are not configured");
    }

    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
};

// Delivery Fee
const DELIVERY_FEE = 2;

// Validate Address
const validateAddress = (address) => {
    const requiredFields = [
        "firstName",
        "lastName",
        "email",
        "street",
        "city",
        "state",
        "zipcode",
        "country",
        "phone"
    ];

    if (!address || typeof address !== "object") {
        return false;
    }

    return requiredFields.every(
        field =>
            typeof address[field] === "string" &&
            address[field].trim().length > 0
    );
};

// Calculate Order Using Database Prices
const calculateOrder = async (items) => {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("Cart is empty");
    }

    const foodIds = items.map(item => {
        if (
            !item.foodId ||
            !mongoose.Types.ObjectId.isValid(item.foodId) ||
            !Number.isInteger(item.quantity) ||
            item.quantity < 1
        ) {
            throw new Error("Invalid food item or quantity");
        }

        return String(item.foodId);
    });

    const uniqueIds = [...new Set(foodIds)];

    const foods = await foodModel.find({
        _id: { $in: uniqueIds }
    });

    if (foods.length !== uniqueIds.length) {
        throw new Error(
            "Some food items are unavailable in the database"
        );
    }

    const foodMap = new Map(
        foods.map(food => [String(food._id), food])
    );

    const verifiedItems = items.map(item => {
        const food = foodMap.get(String(item.foodId));

        return {
            foodId: String(food._id),
            name: food.name,
            price: food.price,
            quantity: item.quantity,
            image: food.image || ""
        };
    });

    const subtotal = verifiedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const amount = Number(
        (subtotal + DELIVERY_FEE).toFixed(2)
    );

    return {
        items: verifiedItems,
        amount
    };
};

// Validate Order Data
const validateOrderData = (req, res) => {
    if (!req.userId) {
        res.status(401).json({
            success: false,
            message: "Please login first"
        });

        return false;
    }

    if (!validateAddress(req.body.address)) {
        res.status(400).json({
            success: false,
            message: "Complete delivery address is required"
        });

        return false;
    }

    return true;
};

// COD: Place Order
const placeOrder = async (req, res) => {
    try {
        if (!validateOrderData(req, res)) return;

        const { items, address } = req.body;

        const calculated = await calculateOrder(items);

        const newOrder = new orderModel({
            userId: req.userId,
            items: calculated.items,
            amount: calculated.amount,
            address,
            paymentMethod: "COD",
            payment: false,
            paymentStatus: "Pending"
        });

        await newOrder.save();

        return res.status(201).json({
            success: true,
            message: "COD order placed successfully",
            orderId: newOrder._id,
            amount: newOrder.amount
        });

    } catch (error) {
        console.error("COD order error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Failed to place order"
        });
    }
};

// Online Payment: Create Razorpay Order
const createRazorpayOrder = async (req, res) => {
    let pendingOrder = null;

    try {
        if (!validateOrderData(req, res)) return;

        const { items, address } = req.body;

        const calculated = await calculateOrder(items);

        const razorpay = getRazorpay();

        pendingOrder = new orderModel({
            userId: req.userId,
            items: calculated.items,
            amount: calculated.amount,
            address,
            paymentMethod: "Online",
            payment: false,
            paymentStatus: "Pending"
        });

        await pendingOrder.save();

        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(calculated.amount * 100),
            currency: "INR",
            receipt: String(pendingOrder._id)
        });

        pendingOrder.razorpayOrderId = razorpayOrder.id;

        await pendingOrder.save();

        return res.status(200).json({
            success: true,
            message: "Razorpay order created successfully",
            orderId: pendingOrder._id,
            razorpayOrderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            key: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.error("Razorpay order creation error:", error);

        if (pendingOrder) {
            await orderModel.findByIdAndDelete(
                pendingOrder._id
            ).catch(deleteError => {
                console.error(
                    "Pending order cleanup error:",
                    deleteError
                );
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to create Razorpay order"
        });
    }
};

// Online Payment: Verify Razorpay Payment
const verifyRazorpayPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !req.userId ||
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification details are required"
            });
        }

        if (!/^[a-fA-F0-9]{64}$/.test(razorpay_signature)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        const secret = process.env.RAZORPAY_KEY_SECRET;

        if (!secret) {
            return res.status(500).json({
                success: false,
                message: "Razorpay secret is not configured"
            });
        }

        const order = await orderModel.findOne({
            userId: req.userId,
            razorpayOrderId: razorpay_order_id,
            paymentMethod: "Online"
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const body =
            razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(body)
            .digest("hex");

        const expectedBuffer = Buffer.from(
            expectedSignature,
            "hex"
        );

        const signatureBuffer = Buffer.from(
            razorpay_signature,
            "hex"
        );

        if (
            expectedBuffer.length !== signatureBuffer.length ||
            !crypto.timingSafeEqual(
                expectedBuffer,
                signatureBuffer
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification failed"
            });
        }

        if (order.paymentStatus === "Paid") {
            return res.status(200).json({
                success: true,
                message: "Payment already verified",
                orderId: order._id
            });
        }

        order.payment = true;
        order.paymentStatus = "Paid";
        order.razorpayPaymentId = razorpay_payment_id;

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            orderId: order._id
        });

    } catch (error) {
        console.error("Payment verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Payment verification failed"
        });
    }
};

// Admin: List All Orders
const listOrders = async (req, res) => {
    try {
        const orders = await orderModel
            .find({})
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: orders
        });

    } catch (error) {
        console.error("Error fetching orders:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch orders"
        });
    }
};

// User: List Logged-in User Orders
const listUserOrders = async (req, res) => {
    try {
        const orders = await orderModel
            .find({ userId: req.userId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: orders
        });

    } catch (error) {
        console.error("User orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your orders"
        });
    }
};

// User: Get Order Details
const getOrderDetails = async (req, res) => {
    try {
        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await orderModel.findOne({
            _id: orderId,
            userId: req.userId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: order
        });

    } catch (error) {
        console.error("Order details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch order details"
        });
    }
};

// Admin: Update Order Status
const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Food Processing",
            "Out for Delivery",
            "Delivered"
        ];

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const updatedOrder = await orderModel.findByIdAndUpdate(
            orderId,
            { status },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            data: updatedOrder
        });

    } catch (error) {
        console.error("Update order status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update order status"
        });
    }
};

// Admin: Remove Order
const removeOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Valid order ID is required"
            });
        }

        const deletedOrder = await orderModel.findByIdAndDelete(
            orderId
        );

        if (!deletedOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order removed successfully"
        });

    } catch (error) {
        console.error("Remove order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove order"
        });
    }
};

// Export Controllers
export {
    placeOrder,
    createRazorpayOrder,
    verifyRazorpayPayment,
    listOrders,
    listUserOrders,
    getOrderDetails,
    updateOrderStatus,
    removeOrder
};
