
import React, { useEffect, useState } from "react";
import "./Profile.css";

const API_URL = "https://food-delivery-backend-a263.onrender.com/api/user";
const IMAGE_URL = "https://food-delivery-backend-a263.onrender.com/images";

const emptyAddress = {
    label: "Home",
    fullName: "",
    phone: "",
    houseNo: "",
    street: "",
    landmark: "",
    city: "",
    state: "",
    pincode: ""
};

const Profile = () => {
    const [user, setUser] = useState(null);

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");

    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [newEmail, setNewEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [emailError, setEmailError] = useState("");
    const [emailMessage, setEmailMessage] = useState("");

    // Saved Address States
    const [addresses, setAddresses] = useState([]);
    const [addressForm, setAddressForm] = useState(emptyAddress);
    const [editingAddressId, setEditingAddressId] = useState(null);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [savingAddress, setSavingAddress] = useState(false);
    const [addressError, setAddressError] = useState("");
    const [addressMessage, setAddressMessage] = useState("");

    // Get authentication token
    const getToken = () => localStorage.getItem("token");

    // Load user profile
    useEffect(() => {
        const fetchProfile = async () => {
            const token = getToken();

            if (!token) {
                setError("Please login to view your profile");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_URL}/profile`, {
                    headers: {
                        Authorization: token
                    }
                });

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Failed to fetch profile"
                    );
                }

                setUser(data.user);
                setName(data.user.name || "");
                setPhone(data.user.phone || "");
                setAddress(data.user.address || "");

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Load saved addresses
    const fetchAddresses = async () => {
        const token = getToken();

        if (!token) {
            setAddressError("Please login to manage addresses");
            setLoadingAddresses(false);
            return;
        }

        try {
            setLoadingAddresses(true);
            setAddressError("");

            const response = await fetch(`${API_URL}/addresses`, {
                headers: {
                    Authorization: token
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Failed to load saved addresses"
                );
            }

            setAddresses(data.addresses || []);

        } catch (err) {
            setAddressError(err.message);
        } finally {
            setLoadingAddresses(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    // Clean up temporary image preview
    useEffect(() => {
        return () => {
            if (imagePreview.startsWith("blob:")) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    // Select profile picture
    const handleImageChange = (event) => {
        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB");
            event.target.value = "";
            return;
        }

        setError("");
        setMessage("");
        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    // Remove profile picture
    const handleRemovePhoto = async () => {
        setError("");
        setMessage("");

        if (selectedImage) {
            setSelectedImage(null);
            setImagePreview("");
            return;
        }

        if (!user?.profileImage) {
            setImagePreview("");
            return;
        }

        const token = getToken();

        if (!token) {
            setError("Please login first");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("name", name);
            formData.append("phone", phone);
            formData.append("address", address);
            formData.append("removeProfileImage", "true");

            const response = await fetch(`${API_URL}/profile`, {
                method: "PUT",
                headers: {
                    Authorization: token
                },
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Failed to remove profile photo"
                );
            }

            setUser(data.user);
            setSelectedImage(null);
            setImagePreview("");
            setMessage("Profile photo removed successfully!");

            window.dispatchEvent(new Event("auth-change"));

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Update profile
    const handleUpdateProfile = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        const token = getToken();

        if (!token) {
            setError("Please login first");
            setSaving(false);
            return;
        }

        try {
            const formData = new FormData();

            formData.append("name", name);
            formData.append("phone", phone);
            formData.append("address", address);

            if (selectedImage) {
                formData.append("profileImage", selectedImage);
            }

            const response = await fetch(`${API_URL}/profile`, {
                method: "PUT",
                headers: {
                    Authorization: token
                },
                body: formData
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Failed to update profile"
                );
            }

            setUser(data.user);
            setName(data.user.name || "");
            setPhone(data.user.phone || "");
            setAddress(data.user.address || "");
            setSelectedImage(null);
            setImagePreview("");

            setMessage("Profile updated successfully!");

            window.dispatchEvent(new Event("auth-change"));

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // Request email change OTP
    const handleSendOtp = async (event) => {
        event.preventDefault();

        setSendingOtp(true);
        setEmailError("");
        setEmailMessage("");

        const token = getToken();

        if (!token) {
            setEmailError("Please login first");
            setSendingOtp(false);
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/change-email/request-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: token
                    },
                    body: JSON.stringify({
                        newEmail: newEmail.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Failed to send OTP"
                );
            }

            setOtpSent(true);
            setOtp("");
            setEmailMessage(
                data.message || "OTP sent to your new email address."
            );

        } catch (err) {
            setEmailError(err.message);
        } finally {
            setSendingOtp(false);
        }
    };

    // Verify email OTP
    const handleVerifyOtp = async (event) => {
        event.preventDefault();

        setVerifyingOtp(true);
        setEmailError("");
        setEmailMessage("");

        const token = getToken();

        if (!token) {
            setEmailError("Please login first");
            setVerifyingOtp(false);
            return;
        }

        try {
            const response = await fetch(
                `${API_URL}/change-email/verify-otp`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: token
                    },
                    body: JSON.stringify({ otp })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "OTP verification failed"
                );
            }

            if (data.user) {
                setUser(data.user);
            }

            setNewEmail("");
            setOtp("");
            setOtpSent(false);

            setEmailMessage(
                data.message || "Email address changed successfully!"
            );

            window.dispatchEvent(new Event("auth-change"));

        } catch (err) {
            setEmailError(err.message);
        } finally {
            setVerifyingOtp(false);
        }
    };

    // Handle address form fields
    const handleAddressChange = (event) => {
        const { name, value } = event.target;

        setAddressForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Open add address form
    const handleAddAddress = () => {
        setEditingAddressId(null);
        setAddressForm({
            ...emptyAddress,
            fullName: user?.name || "",
            phone: user?.phone || ""
        });
        setAddressError("");
        setAddressMessage("");
        setShowAddressForm(true);
    };

    // Open edit address form
    const handleEditAddress = (item) => {
        setEditingAddressId(item._id);

        setAddressForm({
            label: item.label || "Home",
            fullName: item.fullName || "",
            phone: item.phone || "",
            houseNo: item.houseNo || "",
            street: item.street || "",
            landmark: item.landmark || "",
            city: item.city || "",
            state: item.state || "",
            pincode: item.pincode || ""
        });

        setAddressError("");
        setAddressMessage("");
        setShowAddressForm(true);

        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: "smooth"
        });
    };

    // Close address form
    const handleCancelAddress = () => {
        setShowAddressForm(false);
        setEditingAddressId(null);
        setAddressForm(emptyAddress);
        setAddressError("");
    };

    // Add or update saved address
    const handleSaveAddress = async (event) => {
        event.preventDefault();

        setSavingAddress(true);
        setAddressError("");
        setAddressMessage("");

        const token = getToken();

        if (!token) {
            setAddressError("Please login first");
            setSavingAddress(false);
            return;
        }

        try {
            const isEditing = Boolean(editingAddressId);

            const url = isEditing
                ? `${API_URL}/addresses/${editingAddressId}`
                : `${API_URL}/addresses`;

            const response = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token
                },
                body: JSON.stringify(addressForm)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to save address"
                );
            }

            setAddresses(data.addresses || []);
            setShowAddressForm(false);
            setEditingAddressId(null);
            setAddressForm(emptyAddress);

            setAddressMessage(
                isEditing
                    ? "Address updated successfully!"
                    : "Address added successfully!"
            );

        } catch (err) {
            setAddressError(err.message);
        } finally {
            setSavingAddress(false);
        }
    };

    // Delete saved address
    const handleDeleteAddress = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this address?"
        );

        if (!confirmed) return;

        const token = getToken();

        if (!token) {
            setAddressError("Please login first");
            return;
        }

        try {
            setAddressError("");
            setAddressMessage("");

            const response = await fetch(
                `${API_URL}/addresses/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: token
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to delete address"
                );
            }

            setAddresses(data.addresses || []);
            setAddressMessage("Address deleted successfully!");

            if (editingAddressId === id) {
                handleCancelAddress();
            }

        } catch (err) {
            setAddressError(err.message);
        }
    };

    // Set default address
    const handleSetDefaultAddress = async (id) => {
        const token = getToken();

        if (!token) {
            setAddressError("Please login first");
            return;
        }

        try {
            setAddressError("");
            setAddressMessage("");

            const response = await fetch(
                `${API_URL}/addresses/${id}/default`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: token
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to set default address"
                );
            }

            setAddresses(data.addresses || []);
            setAddressMessage("Default address updated successfully!");

        } catch (err) {
            setAddressError(err.message);
        }
    };

    if (loading) {
        return <div className="profile">Loading profile...</div>;
    }

    if (error && !user) {
        return (
            <div className="profile profile-error">
                {error}
            </div>
        );
    }

    const currentImage =
        imagePreview ||
        (user?.profileImage
            ? `${IMAGE_URL}/${user.profileImage}`
            : "");

    return (
        <div className="profile">
            <div className="profile-container">

                <h2>My Profile</h2>

                {/* PROFILE FORM */}
                <form
                    className="profile-form"
                    onSubmit={handleUpdateProfile}
                >
                    <div className="profile-picture-section">

                        <div className="profile-picture">
                            {currentImage ? (
                                <img
                                    src={currentImage}
                                    alt="Profile"
                                />
                            ) : (
                                <span>
                                    {name
                                        ? name.charAt(0).toUpperCase()
                                        : "U"}
                                </span>
                            )}
                        </div>

                        <div className="profile-image-actions">
                            <label
                                htmlFor="profile-image"
                                className="profile-image-button"
                            >
                                Change Photo
                            </label>

                            {currentImage && (
                                <button
                                    type="button"
                                    className="profile-remove-button"
                                    onClick={handleRemovePhoto}
                                    disabled={saving}
                                >
                                    {saving ? "Removing..." : "Remove Photo"}
                                </button>
                            )}
                        </div>

                        <input
                            id="profile-image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            hidden
                        />

                        <small>Maximum image size: 5 MB</small>
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-name">Full Name</label>
                        <input
                            id="profile-name"
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Enter your name"
                            required
                        />
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-email">
                            Current Email Address
                        </label>
                        <input
                            id="profile-email"
                            type="email"
                            value={user?.email || ""}
                            readOnly
                        />
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-phone">Phone Number</label>
                        <input
                            id="profile-phone"
                            type="tel"
                            value={phone}
                            onChange={(event) => setPhone(event.target.value)}
                            placeholder="Enter your phone number"
                        />
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-address">
                            Delivery Address
                        </label>
                        <textarea
                            id="profile-address"
                            value={address}
                            onChange={(event) => setAddress(event.target.value)}
                            placeholder="Enter your full delivery address"
                            rows="4"
                        />
                    </div>

                    {error && (
                        <p className="profile-error-message">{error}</p>
                    )}

                    {message && (
                        <p className="profile-success-message">{message}</p>
                    )}

                    <button
                        type="submit"
                        className="profile-save-button"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </form>

                {/* CHANGE EMAIL */}
                <div className="profile-email-section">
                    <h3>Change Email Address</h3>

                    <form
                        className="profile-form"
                        onSubmit={handleSendOtp}
                    >
                        <div className="profile-field">
                            <label htmlFor="new-email">
                                New Email Address
                            </label>
                            <input
                                id="new-email"
                                type="email"
                                value={newEmail}
                                onChange={(event) => {
                                    setNewEmail(event.target.value);
                                    setOtpSent(false);
                                    setOtp("");
                                    setEmailError("");
                                    setEmailMessage("");
                                }}
                                placeholder="Enter your new email"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="profile-save-button"
                            disabled={
                                sendingOtp ||
                                !newEmail.trim() ||
                                newEmail.trim().toLowerCase() ===
                                    (user?.email || "").toLowerCase()
                            }
                        >
                            {sendingOtp ? "Sending OTP..." : "Send OTP"}
                        </button>
                    </form>

                    {otpSent && (
                        <form
                            className="profile-form profile-otp-form"
                            onSubmit={handleVerifyOtp}
                        >
                            <div className="profile-field">
                                <label htmlFor="email-otp">
                                    Enter 6-Digit OTP
                                </label>
                                <input
                                    id="email-otp"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    maxLength="6"
                                    value={otp}
                                    onChange={(event) => {
                                        setOtp(
                                            event.target.value.replace(/\D/g, "")
                                        );
                                    }}
                                    placeholder="Enter OTP"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="profile-save-button"
                                disabled={verifyingOtp || otp.length !== 6}
                            >
                                {verifyingOtp ? "Verifying..." : "Verify OTP"}
                            </button>
                        </form>
                    )}

                    {emailError && (
                        <p className="profile-error-message">
                            {emailError}
                        </p>
                    )}

                    {emailMessage && (
                        <p className="profile-success-message">
                            {emailMessage}
                        </p>
                    )}
                </div>

                {/* SAVED ADDRESSES */}
                <div className="saved-address-section">

                    <div className="saved-address-heading">
                        <div>
                            <h3>My Saved Addresses</h3>
                            <p>
                                Manage your delivery addresses
                            </p>
                        </div>

                        <button
                            type="button"
                            className="add-address-button"
                            onClick={handleAddAddress}
                            disabled={addresses.length >= 10}
                        >
                            + Add Address
                        </button>
                    </div>

                    {addressError && (
                        <p className="profile-error-message">
                            {addressError}
                        </p>
                    )}

                    {addressMessage && (
                        <p className="profile-success-message">
                            {addressMessage}
                        </p>
                    )}

                    {loadingAddresses ? (
                        <p className="address-empty-message">
                            Loading saved addresses...
                        </p>
                    ) : addresses.length === 0 ? (
                        <div className="address-empty-message">
                            <h4>No saved addresses yet</h4>
                            <p>
                                Add your home or work address for faster checkout.
                            </p>
                        </div>
                    ) : (
                        <div className="saved-address-list">
                            {addresses.map((item) => (
                                <div
                                    className={`saved-address-card ${
                                        item.isDefault ? "default-address" : ""
                                    }`}
                                    key={item._id}
                                >
                                    <div className="saved-address-card-top">
                                        <div className="address-label">
                                            <span className="address-label-icon">
                                                {item.label === "Home"
                                                    ? "⌂"
                                                    : item.label === "Work"
                                                    ? "▣"
                                                    : "⌖"}
                                            </span>
                                            <strong>{item.label}</strong>
                                        </div>

                                        {item.isDefault && (
                                            <span className="default-address-badge">
                                                Default
                                            </span>
                                        )}
                                    </div>

                                    <h4>{item.fullName}</h4>

                                    <p className="saved-address-text">
                                        {item.houseNo}
                                        {item.street ? `, ${item.street}` : ""}
                                        {item.landmark
                                            ? `, ${item.landmark}`
                                            : ""}
                                    </p>

                                    <p className="saved-address-text">
                                        {item.city}, {item.state} - {item.pincode}
                                    </p>

                                    <p className="saved-address-phone">
                                        Phone: {item.phone}
                                    </p>

                                    <div className="saved-address-actions">
                                        {!item.isDefault && (
                                            <button
                                                type="button"
                                                className="address-default-button"
                                                onClick={() =>
                                                    handleSetDefaultAddress(item._id)
                                                }
                                            >
                                                Set as Default
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            className="address-edit-button"
                                            onClick={() =>
                                                handleEditAddress(item)
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="address-delete-button"
                                            onClick={() =>
                                                handleDeleteAddress(item._id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ADD / EDIT ADDRESS FORM */}
                    {showAddressForm && (
                        <div className="address-form-container">
                            <h3>
                                {editingAddressId
                                    ? "Edit Address"
                                    : "Add New Address"}
                            </h3>

                            <form
                                className="saved-address-form"
                                onSubmit={handleSaveAddress}
                            >
                                <div className="profile-field">
                                    <label htmlFor="address-label">
                                        Address Type
                                    </label>
                                    <select
                                        id="address-label"
                                        name="label"
                                        value={addressForm.label}
                                        onChange={handleAddressChange}
                                        required
                                    >
                                        <option value="Home">Home</option>
                                        <option value="Work">Work</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="address-fullName">
                                        Full Name
                                    </label>
                                    <input
                                        id="address-fullName"
                                        name="fullName"
                                        type="text"
                                        value={addressForm.fullName}
                                        onChange={handleAddressChange}
                                        placeholder="Enter receiver name"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="address-phone">
                                        Phone Number
                                    </label>
                                    <input
                                        id="address-phone"
                                        name="phone"
                                        type="tel"
                                        value={addressForm.phone}
                                        onChange={handleAddressChange}
                                        placeholder="Enter phone number"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="address-houseNo">
                                        House / Flat / Building
                                    </label>
                                    <input
                                        id="address-houseNo"
                                        name="houseNo"
                                        type="text"
                                        value={addressForm.houseNo}
                                        onChange={handleAddressChange}
                                        placeholder="House number or flat"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="address-street">
                                        Street / Area
                                    </label>
                                    <input
                                        id="address-street"
                                        name="street"
                                        type="text"
                                        value={addressForm.street}
                                        onChange={handleAddressChange}
                                        placeholder="Enter street or area"
                                    />
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="address-landmark">
                                        Landmark
                                    </label>
                                    <input
                                        id="address-landmark"
                                        name="landmark"
                                        type="text"
                                        value={addressForm.landmark}
                                        onChange={handleAddressChange}
                                        placeholder="Nearby landmark (optional)"
                                    />
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="address-city">City</label>
                                    <input
                                        id="address-city"
                                        name="city"
                                        type="text"
                                        value={addressForm.city}
                                        onChange={handleAddressChange}
                                        placeholder="Enter city"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="address-state">State</label>
                                    <input
                                        id="address-state"
                                        name="state"
                                        type="text"
                                        value={addressForm.state}
                                        onChange={handleAddressChange}
                                        placeholder="Enter state"
                                        required
                                    />
                                </div>

                                <div className="profile-field">
                                    <label htmlFor="address-pincode">
                                        Pincode
                                    </label>
                                    <input
                                        id="address-pincode"
                                        name="pincode"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength="6"
                                        value={addressForm.pincode}
                                        onChange={handleAddressChange}
                                        placeholder="6-digit pincode"
                                        required
                                    />
                                </div>

                                {addressError && (
                                    <p className="profile-error-message">
                                        {addressError}
                                    </p>
                                )}

                                <div className="address-form-actions">
                                    <button
                                        type="submit"
                                        className="profile-save-button"
                                        disabled={savingAddress}
                                    >
                                        {savingAddress
                                            ? "Saving..."
                                            : editingAddressId
                                            ? "Update Address"
                                            : "Save Address"}
                                    </button>

                                    <button
                                        type="button"
                                        className="address-cancel-button"
                                        onClick={handleCancelAddress}
                                        disabled={savingAddress}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <p className="address-limit-note">
                        You can save up to 10 delivery addresses.
                    </p>
                </div>

            </div>
        </div>
    );
};

export default Profile;
