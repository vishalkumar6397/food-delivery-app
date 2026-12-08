
import React, { useState } from "react";
import "./Add.css";
import AdminSidebar from "../../../Components/AdminSidebar/AdminSidebar";

const Add = () => {
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        category: "Salad"
    });

    const categories = [
        "Salad",
        "Rolls",
        "Deserts",
        "Sandwich",
        "Cake",
        "Pure Veg",
        "Pasta",
        "Noodles"
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!image) {
            setMessage("Please select a food image");
            return;
        }

        if (
            !formData.name.trim() ||
            !formData.description.trim() ||
            formData.price === "" ||
            !Number.isFinite(Number(formData.price)) ||
            Number(formData.price) < 0
        ) {
            setMessage("Please enter valid food details");
            return;
        }

        try {
            setLoading(true);

            const token = localStorage.getItem("token");

            if (!token) {
                setMessage("Please login as admin first");
                return;
            }

            const data = new FormData();

            data.append("name", formData.name.trim());
            data.append("description", formData.description.trim());
            data.append("price", formData.price);
            data.append("category", formData.category);
            data.append("image", image);

            const response = await fetch(
                "https://food-delivery-backend-a263.onrender.com/api/food/add",
                {
                    method: "POST",
                    headers: {
                        Authorization: token
                    },
                    body: data
                }
            );

            const result = await response.json();

            if (result.success) {
                setMessage("Food added successfully!");

                setFormData({
                    name: "",
                    description: "",
                    price: "",
                    category: "Salad"
                });

                setImage(null);

                const fileInput = document.getElementById("food-image");
                if (fileInput) fileInput.value = "";

            } else {
                setMessage(result.message || "Unable to add food");
            }

        } catch (error) {
            console.error("Add Food Error:", error);
            setMessage("Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-layout">
            <AdminSidebar />

            <div className="admin-content">
                <div className="admin-header">
                    <h1>Add New Food</h1>
                    <p>Add food items to your restaurant menu</p>
                </div>

                <form className="add-food-form" onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Food Name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Enter food name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            placeholder="Enter food description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Price (₹)</label>
                        <input
                            type="number"
                            name="price"
                            placeholder="Enter price"
                            min="0"
                            step="0.01"
                            value={formData.price}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Food Category</label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                        >
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Food Image</label>
                        <input
                            id="food-image"
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                                setImage(e.target.files?.[0] || null)
                            }
                            required
                        />

                        {image && (
                            <p className="selected-image">
                                Selected: {image.name}
                            </p>
                        )}
                    </div>

                    {message && (
                        <p className="add-food-message">{message}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Adding Food..." : "ADD FOOD"}
                    </button>

                </form>
            </div>
        </div>
    );
};

export default Add;
