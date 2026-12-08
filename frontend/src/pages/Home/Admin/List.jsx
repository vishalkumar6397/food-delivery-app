
import React, { useEffect, useState } from "react";
import "./List.css";
import AdminSidebar from "../../../Components/AdminSidebar/AdminSidebar";

const List = () => {
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch all food items
    const fetchFoodList = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "https://food-delivery-backend-a263.onrender.com/api/food/list"
            );

            const result = await response.json();

            if (result.success) {
                setFoods(result.data);
            } else {
                setError(result.message || "Unable to fetch food items");
            }

        } catch (error) {
            console.error("Food List Error:", error);
            setError("Server error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Delete food item
    const removeFood = async (foodId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this food item?"
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");

            const response = await fetch(
                "https://food-delivery-backend-a263.onrender.com/api/food/remove",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: token
                    },
                    body: JSON.stringify({
                        id: foodId
                    })
                }
            );

            const result = await response.json();

            if (result.success) {
                setFoods((prevFoods) =>
                    prevFoods.filter((food) => food._id !== foodId)
                );
                alert("Food removed successfully!");
            } else {
                alert(result.message || "Unable to remove food");
            }

        } catch (error) {
            console.error("Remove Food Error:", error);
            alert("Server error. Please try again.");
        }
    };

    useEffect(() => {
        fetchFoodList();
    }, []);

    return (
        <div className="admin-layout">
            <AdminSidebar />

            <div className="admin-content">
                <div className="admin-header">
                    <h1>Food List</h1>
                    <p>Manage all your restaurant food items</p>
                </div>

                {loading && <p>Loading food items...</p>}

                {error && <p className="food-list-error">{error}</p>}

                {!loading && !error && foods.length === 0 && (
                    <p>No food items found.</p>
                )}

                {!loading && foods.length > 0 && (
                    <div className="food-list-container">
                        <div className="food-list-header">
                            <span>Image</span>
                            <span>Name</span>
                            <span>Category</span>
                            <span>Price</span>
                            <span>Action</span>
                        </div>

                        {foods.map((food) => (
                            <div className="food-list-row" key={food._id}>
                                <img
                                    src={`https://food-delivery-backend-a263.onrender.com/images/${food.image}`}
                                    alt={food.name}
                                />

                                <p>{food.name}</p>
                                <p>{food.category}</p>
                                <p>₹{food.price}</p>

                                <button
                                    type="button"
                                    onClick={() => removeFood(food._id)}
                                >
                                    Delete
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default List;
