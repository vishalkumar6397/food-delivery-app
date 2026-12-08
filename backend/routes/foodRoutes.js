// import express from "express";

// import {
//     addFood,
//     listFood,
//     removeFood,
//     bulkAddFood
// } from "../controllers/foodControllers.js";

// import multer from "multer";

// const foodRouter = express.Router();

// // Image upload storage
// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "uploads");
//     },

//     filename: (req, file, cb) => {
//         cb(null, `${Date.now()}-${file.originalname}`);
//     }
// });

// // Image upload configuration
// const upload = multer({
//     storage: storage,
//     limits: {
//         fileSize: 5 * 1024 * 1024
//     },
//     fileFilter: (req, file, cb) => {
//         if (file.mimetype.startsWith("image/")) {
//             cb(null, true);
//         } else {
//             cb(new Error("Only image files are allowed"));
//         }
//     }
// });

// // Add single food
// foodRouter.post("/add", upload.single("image"), addFood);

// // Add 32 food items
// foodRouter.post("/bulk-add", bulkAddFood);

// // Get all food
// foodRouter.get("/list", listFood);

// // Remove food
// foodRouter.post("/remove", removeFood);

// export default foodRouter;



import express from "express";
import multer from "multer";

import {
    addFood,
    listFood,
    removeFood,
    bulkAddFood
} from "../controllers/foodControllers.js";

import adminAuth from "../middleware/adminAuth.js";

const foodRouter = express.Router();

// Image upload storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads");
    },

    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

// Image upload configuration
const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    }
});

// Add food - Admin only
foodRouter.post(
    "/add",
    adminAuth,
    upload.single("image"),
    addFood
);

// Bulk add food - Admin only
foodRouter.post(
    "/bulk-add",
    adminAuth,
    bulkAddFood
);

// Get all food - Public
foodRouter.get("/list", listFood);

// Remove food - Admin only
foodRouter.post(
    "/remove",
    adminAuth,
    removeFood
);

export default foodRouter;
