
import express from "express";

import {
    placeOrder,
    createRazorpayOrder,
    verifyRazorpayPayment,
    listOrders,
    listUserOrders,
    getOrderDetails,
    updateOrderStatus,
    removeOrder
} from "../controllers/orderController.js";

import authMiddleware from "../middleware/auth.js";
import adminAuth from "../middleware/adminAuth.js";

const orderRouter = express.Router();

// COD: Place Order (Login Required)
orderRouter.post(
    "/place",
    authMiddleware,
    placeOrder
);

// Online Payment: Create Razorpay Order
orderRouter.post(
    "/create-razorpay-order",
    authMiddleware,
    createRazorpayOrder
);

// Online Payment: Verify Razorpay Payment
orderRouter.post(
    "/verify-razorpay-payment",
    authMiddleware,
    verifyRazorpayPayment
);

// Get Logged-in User's Orders
orderRouter.get(
    "/my-orders",
    authMiddleware,
    listUserOrders
);

// Get Specific Order Details
orderRouter.get(
    "/details/:orderId",
    authMiddleware,
    getOrderDetails
);

// Admin: Get All Orders
orderRouter.get(
    "/list",
    adminAuth,
    listOrders
);

// Admin: Update Order Status
orderRouter.patch(
    "/status/:orderId",
    adminAuth,
    updateOrderStatus
);

// Admin: Remove Order
orderRouter.delete(
    "/remove/:orderId",
    adminAuth,
    removeOrder
);

export default orderRouter;
