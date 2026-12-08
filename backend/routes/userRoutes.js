

// import express from "express";

// import {
//     registerUser,
//     loginUser,
//     getUserProfile,
//     updateUserProfile,
//     requestEmailChangeOtp,
//     verifyEmailChangeOtp
// } from "../controllers/userController.js";

// import authMiddleware from "../middleware/auth.js";
// import profileUpload from "../middleware/profileUpload.js";

// const userRouter = express.Router();

// userRouter.post("/register", registerUser);
// userRouter.post("/login", loginUser);

// userRouter.get(
//     "/profile",
//     authMiddleware,
//     getUserProfile
// );

// userRouter.put(
//     "/profile",
//     authMiddleware,
//     profileUpload.single("profileImage"),
//     updateUserProfile
// );

// userRouter.post(
//     "/change-email/request-otp",
//     authMiddleware,
//     requestEmailChangeOtp
// );

// userRouter.post(
//     "/change-email/verify-otp",
//     authMiddleware,
//     verifyEmailChangeOtp
// );

// export default userRouter;

import express from "express";

import {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile,
    requestEmailChangeOtp,
    verifyEmailChangeOtp,

    // Saved Address Controllers
    getSavedAddresses,
    addSavedAddress,
    updateSavedAddress,
    deleteSavedAddress,
    setDefaultAddress

} from "../controllers/userController.js";

import authMiddleware from "../middleware/auth.js";
import profileUpload from "../middleware/profileUpload.js";

const userRouter = express.Router();

// Register
userRouter.post("/register", registerUser);

// Login
userRouter.post("/login", loginUser);

// Get Profile
userRouter.get(
    "/profile",
    authMiddleware,
    getUserProfile
);

// Update Profile + Profile Image
userRouter.put(
    "/profile",
    authMiddleware,
    profileUpload.single("profileImage"),
    updateUserProfile
);

// Email Change OTP
userRouter.post(
    "/change-email/request-otp",
    authMiddleware,
    requestEmailChangeOtp
);

userRouter.post(
    "/change-email/verify-otp",
    authMiddleware,
    verifyEmailChangeOtp
);

// ===============================
// SAVED ADDRESS ROUTES
// ===============================

// Get All Saved Addresses
userRouter.get(
    "/addresses",
    authMiddleware,
    getSavedAddresses
);

// Add New Address
userRouter.post(
    "/addresses",
    authMiddleware,
    addSavedAddress
);

// Update Address
userRouter.put(
    "/addresses/:id",
    authMiddleware,
    updateSavedAddress
);

// Delete Address
userRouter.delete(
    "/addresses/:id",
    authMiddleware,
    deleteSavedAddress
);

// Set Default Address
userRouter.patch(
    "/addresses/:id/default",
    authMiddleware,
    setDefaultAddress
);

export default userRouter;
