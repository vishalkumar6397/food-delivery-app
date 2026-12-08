
import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import sendEmail from "../utils/sendEmail.js";
import fs from "fs/promises";
import path from "path";

// ======================================
// COMMON HELPERS
// ======================================

// Generate JWT Token
const createToken = (userId) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in .env");
    }

    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// Delete uploaded file safely
const deleteUploadedFile = async (filename) => {
    if (!filename) return;

    const filePath = path.join(
        process.cwd(),
        "uploads",
        path.basename(filename)
    );

    try {
        await fs.unlink(filePath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("File delete error:", error);
        }
    }
};

// Remove sensitive fields before returning user data
const getSafeUser = (user) => {
    const safeUser = user.toObject();

    delete safeUser.password;
    delete safeUser.pendingEmail;
    delete safeUser.emailOtpHash;
    delete safeUser.emailOtpExpires;
    delete safeUser.emailOtpAttempts;

    return safeUser;
};

// Address validation
const validateAddress = (data) => {
    const requiredFields = [
        "label",
        "fullName",
        "phone",
        "houseNo",
        "city",
        "state",
        "pincode"
    ];

    for (const field of requiredFields) {
        if (
            typeof data[field] !== "string" ||
            !data[field].trim()
        ) {
            return "Please fill all required address fields";
        }
    }

    const phone = data.phone.trim();
    const pincode = data.pincode.trim();

    if (!/^[+]?[0-9\s-]{7,15}$/.test(phone)) {
        return "Please enter a valid phone number";
    }

    if (!/^\d{6}$/.test(pincode)) {
        return "Please enter a valid 6-digit pincode";
    }

    return null;
};

// ======================================
// REGISTER USER
// ======================================

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        const existingUser = await userModel.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new userModel({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        const user = await newUser.save();
        const token = createToken(user._id);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            token
        });

    } catch (error) {
        console.error("Register error:", error);

        return res.status(500).json({
            success: false,
            message: "Error registering user"
        });
    }
};

// ======================================
// LOGIN USER
// ======================================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await userModel.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = createToken(user._id);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Error logging in"
        });
    }
};

// ======================================
// GET USER PROFILE
// ======================================

const getUserProfile = async (req, res) => {
    try {
        const user = await userModel
            .findById(req.userId)
            .select(
                "-password -pendingEmail -emailOtpHash -emailOtpExpires -emailOtpAttempts"
            );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Error fetching user profile"
        });
    }
};

// ======================================
// UPDATE PROFILE + UPLOAD / REMOVE PHOTO
// ======================================

const updateUserProfile = async (req, res) => {
    const uploadedFile = req.file?.filename || null;

    try {
        const {
            name,
            address,
            phone,
            removeProfileImage
        } = req.body || {};

        if (
            typeof name !== "string" ||
            !name.trim()
        ) {
            await deleteUploadedFile(uploadedFile);

            return res.status(400).json({
                success: false,
                message: "Name is required"
            });
        }

        const cleanedPhone =
            typeof phone === "string" ? phone.trim() : "";

        if (
            cleanedPhone &&
            !/^[+]?[0-9\s-]{7,15}$/.test(cleanedPhone)
        ) {
            await deleteUploadedFile(uploadedFile);

            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number"
            });
        }

        const user = await userModel.findById(req.userId);

        if (!user) {
            await deleteUploadedFile(uploadedFile);

            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const oldImage = user.profileImage;

        user.name = name.trim();

        user.address =
            typeof address === "string" ? address.trim() : "";

        user.phone = cleanedPhone;

        // Upload new profile image
        if (req.file) {
            user.profileImage = req.file.filename;
        }

        // Remove existing profile image
        else if (removeProfileImage === "true") {
            user.profileImage = "";
        }

        await user.save();

        // Delete old image only after successful save
        if (
            oldImage &&
            (req.file || removeProfileImage === "true")
        ) {
            await deleteUploadedFile(oldImage);
        }

        return res.status(200).json({
            success: true,
            message:
                removeProfileImage === "true" && !req.file
                    ? "Profile photo removed successfully"
                    : "Profile updated successfully",
            user: getSafeUser(user)
        });

    } catch (error) {
        console.error("Update profile error:", error);

        // Remove newly uploaded file if database update failed
        await deleteUploadedFile(uploadedFile);

        return res.status(500).json({
            success: false,
            message: "Error updating profile"
        });
    }
};

// ======================================
// REQUEST EMAIL CHANGE OTP
// ======================================

const requestEmailChangeOtp = async (req, res) => {
    try {
        const { newEmail } = req.body || {};

        if (
            typeof newEmail !== "string" ||
            !newEmail.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "New email is required"
            });
        }

        const normalizedEmail = newEmail.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        const user = await userModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (normalizedEmail === user.email.toLowerCase()) {
            return res.status(400).json({
                success: false,
                message: "This is already your current email"
            });
        }

        const existingEmail = await userModel.findOne({
            email: normalizedEmail,
            _id: { $ne: user._id }
        });

        if (existingEmail) {
            return res.status(400).json({
                success: false,
                message: "This email is already registered"
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        user.pendingEmail = normalizedEmail;
        user.emailOtpHash = otpHash;
        user.emailOtpExpires = new Date(
            Date.now() + 10 * 60 * 1000
        );
        user.emailOtpAttempts = 0;

        await user.save();

        try {
            await sendEmail(
                normalizedEmail,
                "Verify Your New Email Address",
                `
                    <div style="font-family: Arial, sans-serif;">
                        <h2>Email Verification</h2>
                        <p>Your email verification code is:</p>
                        <h1 style="letter-spacing: 6px;">${otp}</h1>
                        <p>This code expires in 10 minutes.</p>
                        <p>If you did not request this change, ignore this email.</p>
                    </div>
                `
            );

        } catch (emailError) {
            console.error(
                "Email sending error:",
                emailError.message
            );

            user.pendingEmail = null;
            user.emailOtpHash = null;
            user.emailOtpExpires = null;
            user.emailOtpAttempts = 0;

            await user.save();

            return res.status(500).json({
                success: false,
                message: "Unable to send verification email. Please try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "OTP sent to your new email address"
        });

    } catch (error) {
        console.error("Request email OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Error requesting email verification"
        });
    }
};

// ======================================
// VERIFY EMAIL CHANGE OTP
// ======================================

const verifyEmailChangeOtp = async (req, res) => {
    try {
        const { otp } = req.body || {};

        if (
            !otp ||
            !/^\d{6}$/.test(String(otp))
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit OTP"
            });
        }

        const user = await userModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (
            !user.pendingEmail ||
            !user.emailOtpHash ||
            !user.emailOtpExpires
        ) {
            return res.status(400).json({
                success: false,
                message: "Please request a new OTP first"
            });
        }

        // Check OTP expiry
        if (user.emailOtpExpires.getTime() < Date.now()) {
            user.pendingEmail = null;
            user.emailOtpHash = null;
            user.emailOtpExpires = null;
            user.emailOtpAttempts = 0;

            await user.save();

            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new OTP"
            });
        }

        // Maximum 5 attempts
        if (user.emailOtpAttempts >= 5) {
            user.pendingEmail = null;
            user.emailOtpHash = null;
            user.emailOtpExpires = null;
            user.emailOtpAttempts = 0;

            await user.save();

            return res.status(400).json({
                success: false,
                message: "Too many attempts. Please request a new OTP"
            });
        }

        const enteredOtpHash = crypto
            .createHash("sha256")
            .update(String(otp))
            .digest("hex");

        const savedHashBuffer = Buffer.from(
            user.emailOtpHash,
            "hex"
        );

        const enteredHashBuffer = Buffer.from(
            enteredOtpHash,
            "hex"
        );

        const isOtpMatch =
            savedHashBuffer.length === enteredHashBuffer.length &&
            crypto.timingSafeEqual(
                savedHashBuffer,
                enteredHashBuffer
            );

        if (!isOtpMatch) {
            user.emailOtpAttempts += 1;

            const attemptsLeft = 5 - user.emailOtpAttempts;

            if (user.emailOtpAttempts >= 5) {
                user.pendingEmail = null;
                user.emailOtpHash = null;
                user.emailOtpExpires = null;
                user.emailOtpAttempts = 0;

                await user.save();

                return res.status(400).json({
                    success: false,
                    message: "Too many incorrect attempts. Please request a new OTP"
                });
            }

            await user.save();

            return res.status(400).json({
                success: false,
                message: `Incorrect OTP. ${attemptsLeft} attempts remaining`
            });
        }

        // Check whether email is already registered
        const existingEmail = await userModel.findOne({
            email: user.pendingEmail,
            _id: { $ne: user._id }
        });

        if (existingEmail) {
            user.pendingEmail = null;
            user.emailOtpHash = null;
            user.emailOtpExpires = null;
            user.emailOtpAttempts = 0;

            await user.save();

            return res.status(400).json({
                success: false,
                message: "This email is already registered"
            });
        }

        user.email = user.pendingEmail;

        // Clear OTP data
        user.pendingEmail = null;
        user.emailOtpHash = null;
        user.emailOtpExpires = null;
        user.emailOtpAttempts = 0;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email updated successfully",
            user: getSafeUser(user)
        });

    } catch (error) {
        console.error("Verify email OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Error verifying email OTP"
        });
    }
};

// ======================================
// SAVED ADDRESSES
// ======================================

// 1. GET ALL SAVED ADDRESSES
const getSavedAddresses = async (req, res) => {
    try {
        const user = await userModel
            .findById(req.userId)
            .select("addresses");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            addresses: user.addresses
        });

    } catch (error) {
        console.error("Get addresses error:", error);

        return res.status(500).json({
            success: false,
            message: "Error fetching addresses"
        });
    }
};

// 2. ADD NEW ADDRESS
const addSavedAddress = async (req, res) => {
    try {
        const data = req.body || {};

        const validationError = validateAddress(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const user = await userModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Maximum 10 addresses
        if (user.addresses.length >= 10) {
            return res.status(400).json({
                success: false,
                message: "You can save maximum 10 addresses"
            });
        }

        const isFirstAddress = user.addresses.length === 0;

        // Keep only one default address
        if (isFirstAddress) {
            user.addresses.forEach((item) => {
                item.isDefault = false;
            });
        }

        user.addresses.push({
            label: data.label.trim(),
            fullName: data.fullName.trim(),
            phone: data.phone.trim(),
            houseNo: data.houseNo.trim(),
            street: typeof data.street === "string"
                ? data.street.trim()
                : "",
            landmark: typeof data.landmark === "string"
                ? data.landmark.trim()
                : "",
            city: data.city.trim(),
            state: data.state.trim(),
            pincode: data.pincode.trim(),
            isDefault: isFirstAddress
        });

        await user.save();

        return res.status(201).json({
            success: true,
            message: "Address added successfully",
            addresses: user.addresses
        });

    } catch (error) {
        console.error("Add address error:", error);

        return res.status(500).json({
            success: false,
            message: "Error adding address"
        });
    }
};

// 3. UPDATE SAVED ADDRESS
const updateSavedAddress = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body || {};

        const validationError = validateAddress(data);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const user = await userModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const address = user.addresses.id(id);

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        address.label = data.label.trim();
        address.fullName = data.fullName.trim();
        address.phone = data.phone.trim();
        address.houseNo = data.houseNo.trim();

        address.street = typeof data.street === "string"
            ? data.street.trim()
            : "";

        address.landmark = typeof data.landmark === "string"
            ? data.landmark.trim()
            : "";

        address.city = data.city.trim();
        address.state = data.state.trim();
        address.pincode = data.pincode.trim();

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Address updated successfully",
            addresses: user.addresses
        });

    } catch (error) {
        console.error("Update address error:", error);

        return res.status(500).json({
            success: false,
            message: "Error updating address"
        });
    }
};

// 4. DELETE SAVED ADDRESS
const deleteSavedAddress = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await userModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const address = user.addresses.id(id);

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        const wasDefault = address.isDefault;

        // Remove selected address from array
        user.addresses.pull(id);

        // If default address was deleted,
        // make the first remaining address default
        if (wasDefault && user.addresses.length > 0) {
            user.addresses.forEach((item, index) => {
                item.isDefault = index === 0;
            });
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Address deleted successfully",
            addresses: user.addresses
        });

    } catch (error) {
        console.error("Delete address error:", error);

        return res.status(500).json({
            success: false,
            message: "Error deleting address"
        });
    }
};

// 5. SET DEFAULT ADDRESS
const setDefaultAddress = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await userModel.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const selectedAddress = user.addresses.id(id);

        if (!selectedAddress) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        // Reset all addresses
        user.addresses.forEach((address) => {
            address.isDefault = false;
        });

        // Set selected address as default
        selectedAddress.isDefault = true;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Default address updated successfully",
            addresses: user.addresses
        });

    } catch (error) {
        console.error("Set default address error:", error);

        return res.status(500).json({
            success: false,
            message: "Error setting default address"
        });
    }
};

// ======================================
// EXPORT ALL CONTROLLERS
// ======================================

export {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile,
    requestEmailChangeOtp,
    verifyEmailChangeOtp,
    getSavedAddresses,
    addSavedAddress,
    updateSavedAddress,
    deleteSavedAddress,
    setDefaultAddress
};
