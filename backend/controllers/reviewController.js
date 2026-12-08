
import mongoose from "mongoose";
import reviewModel from "../models/reviewModel.js";
import orderModel from "../models/orderModel.js";

// Add Food Review
const addReview = async (req, res) => {
    try {
        const { foodId, rating, comment } = req.body;
        const userId = String(req.userId);

        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID"
            });
        }

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5 ||
            typeof comment !== "string" ||
            !comment.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a rating between 1 and 5 and a review"
            });
        }

        // Check whether user has ordered this food
        const hasOrdered = await orderModel.exists({
            userId,
            "items.foodId": String(foodId)
        });

        if (!hasOrdered) {
            return res.status(403).json({
                success: false,
                message: "You can review only food items you have ordered"
            });
        }

        const review = await reviewModel.create({
            foodId,
            userId,
            rating,
            comment: comment.trim()
        });

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully",
            data: review
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this food item"
            });
        }

        console.error("Add review error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit review"
        });
    }
};

// Get Reviews for a Food Item
const getFoodReviews = async (req, res) => {
    try {
        const { foodId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID"
            });
        }

        const reviews = await reviewModel
            .find({ foodId })
            .sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews
            ? Number(
                (
                    reviews.reduce((sum, review) => sum + review.rating, 0) /
                    totalReviews
                ).toFixed(1)
            )
            : 0;

        return res.status(200).json({
            success: true,
            averageRating,
            totalReviews,
            data: reviews
        });

    } catch (error) {
        console.error("Get reviews error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch reviews"
        });
    }
};

export {
    addReview,
    getFoodReviews
};
