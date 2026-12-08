
import express from "express";
import {
    addReview,
    getFoodReviews
} from "../controllers/reviewController.js";

import authMiddleware from "../middleware/auth.js";

const reviewRouter = express.Router();

// Add review (login required)
reviewRouter.post("/add", authMiddleware, addReview);

// Get reviews of a food item (public)
reviewRouter.get("/:foodId", getFoodReviews);

export default reviewRouter;
