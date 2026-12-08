
import React, { useEffect, useState } from "react";
import "./Addresses.css";

const API_URL = "https://food-delivery-backend-a263.onrender.com/api/user";

const Addresses = () => {
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAddresses = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                setError("Please login to view your saved addresses.");
                return;
            }

            const response = await fetch(`${API_URL}/addresses`, {
                method: "GET",
                headers: {
                    Authorization: token
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to fetch addresses");
            }

            setAddresses(data.addresses || []);

        } catch (err) {
            console.error("Fetch addresses error:", err);
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    return (
        <div className="addresses-page">
            <div className="addresses-container">
                <div className="addresses-heading">
                    <div>
                        <h2>My Saved Addresses</h2>
                        <p>Manage your saved delivery addresses.</p>
                    </div>
                </div>

                {loading && (
                    <p className="address-status">Loading addresses...</p>
                )}

                {!loading && error && (
                    <p className="address-error">{error}</p>
                )}

                {!loading && !error && addresses.length === 0 && (
                    <div className="empty-addresses">
                        <h3>No saved addresses found</h3>
                        <p>
                            You have not saved any delivery addresses yet.
                        </p>
                    </div>
                )}

                {!loading && !error && addresses.length > 0 && (
                    <div className="addresses-grid">
                        {addresses.map((address) => (
                            <div className="address-card" key={address._id}>
                                <div className="address-card-header">
                                    <h3>{address.label}</h3>

                                    {address.isDefault && (
                                        <span className="default-address">
                                            Default
                                        </span>
                                    )}
                                </div>

                                <p><strong>{address.fullName}</strong></p>
                                <p>{address.phone}</p>
                                <p>{address.houseNo}</p>

                                {address.street && (
                                    <p>{address.street}</p>
                                )}

                                {address.landmark && (
                                    <p>Landmark: {address.landmark}</p>
                                )}

                                <p>
                                    {address.city}, {address.state} - {address.pincode}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Addresses;
