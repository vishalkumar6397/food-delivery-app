
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const adminAuth = async (req, res, next) => {
    try {
        const token = req.headers.authorization;

        // Check token
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        // Verify JWT token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Find logged-in user
        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        // Check admin permission
        if (user.isAdmin !== true) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only."
            });
        }

        // Store user information
        req.userId = user._id;
        req.user = user;

        next();

    } catch (error) {
        console.error("Admin authentication error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

export default adminAuth;
