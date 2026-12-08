
import mongoose from "mongoose";

// Saved Address Schema
const savedAddressSchema = new mongoose.Schema(
    {
        label: {
            type: String,
            required: true,
            trim: true
        },

        fullName: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        houseNo: {
            type: String,
            required: true,
            trim: true
        },

        street: {
            type: String,
            default: "",
            trim: true
        },

        landmark: {
            type: String,
            default: "",
            trim: true
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        state: {
            type: String,
            required: true,
            trim: true
        },

        pincode: {
            type: String,
            required: true,
            trim: true
        },

        isDefault: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// User Schema
const userSchema = new mongoose.Schema(
    {
        // User Name
        name: {
            type: String,
            required: true,
            trim: true
        },

        // User Email
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },

        // User Password
        password: {
            type: String,
            required: true
        },

        // Phone Number
        phone: {
            type: String,
            default: ""
        },

        // Profile Picture
        profileImage: {
            type: String,
            default: ""
        },

        // Existing Delivery Address
        address: {
            type: String,
            default: ""
        },

        // Multiple Saved Addresses
        addresses: {
            type: [savedAddressSchema],
            default: []
        },

        // Admin Permission
        isAdmin: {
            type: Boolean,
            default: false
        },

        // Email OTP Fields
        pendingEmail: {
            type: String,
            default: null
        },

        emailOtpHash: {
            type: String,
            default: null
        },

        emailOtpExpires: {
            type: Date,
            default: null
        },

        emailOtpAttempts: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const userModel =
    mongoose.models.user ||
    mongoose.model("user", userSchema);

export default userModel;
