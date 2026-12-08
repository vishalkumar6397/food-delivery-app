import "dotenv/config";

import express from "express";
import cors from "cors";

import { connectDB } from "./config/db.js";
import foodRouter from "./routes/foodRoutes.js";
import orderRouter from "./routes/orderRoutes.js";
import userRouter from "./routes/userRoutes.js";
import reviewRouter from "./routes/reviewRoute.js";

// App configuration
const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.json());
app.use(cors());

// Static images
app.use("/images", express.static("uploads"));

// API endpoints
app.use("/api/food", foodRouter);
app.use("/api/order", orderRouter);
app.use("/api/user", userRouter);
app.use("/api/review", reviewRouter);

// Home route
app.get("/", (req, res) => {
    res.send("API working");
});

// Start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server Started on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
