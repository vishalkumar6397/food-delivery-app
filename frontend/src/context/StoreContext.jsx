// import { createContext, useEffect, useState } from "react";
// import { food_list as localFoodList } from "../assets/assets";

// export const StoreContext = createContext(null);

// const StoreContextProvider = (props) => {

//     // Load saved cart from localStorage
//     const [cartItems, setCartItems] = useState(() => {
//         try {
//             const savedCart = localStorage.getItem("cartItems");

//             return savedCart ? JSON.parse(savedCart) : {};
//         } catch (error) {
//             console.error("Error loading cart:", error);
//             return {};
//         }
//     });

//     const [food_list, setFoodList] = useState(localFoodList);
//     const [searchTerm, setSearchTerm] = useState("");
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState("");

//     // Save cart to localStorage whenever cart changes
//     useEffect(() => {
//         try {
//             localStorage.setItem(
//                 "cartItems",
//                 JSON.stringify(cartItems)
//             );
//         } catch (error) {
//             console.error("Error saving cart:", error);
//         }
//     }, [cartItems]);

//     // Fetch food items from MongoDB and combine with local food list
//     useEffect(() => {

//         const fetchFoodList = async () => {
//             try {
//                 setLoading(true);
//                 setError("");

//                 const response = await fetch(
//                     "https://food-delivery-backend-a263.onrender.com/api/food/list"
//                 );

//                 if (!response.ok) {
//                     throw new Error("Failed to fetch food items");
//                 }

//                 const data = await response.json();

//                 if (data.success && Array.isArray(data.data)) {

//                     const databaseFoodList = data.data.map((item) => ({
//                         ...item,
//                         image: `https://food-delivery-backend-a263.onrender.com/images/${item.image}`
//                     }));

//                     // Combine local food items with MongoDB food items
//                     const combinedFoodList = [
//                         ...localFoodList,
//                         ...databaseFoodList
//                     ];

//                     setFoodList(combinedFoodList);

//                     console.log("Local food items:", localFoodList.length);
//                     console.log("Database food items:", databaseFoodList.length);
//                     console.log("Total food items:", combinedFoodList.length);

//                 } else {
//                     // If database response is empty or invalid,
//                     // show local food items
//                     setFoodList(localFoodList);
//                 }

//             } catch (err) {
//                 console.error("Error fetching food:", err);

//                 // Backend unavailable? Local food items will still show
//                 setFoodList(localFoodList);
//                 setError("");

//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchFoodList();

//     }, []);

//     // Add to cart
//     const addToCart = (itemId) => {

//         setCartItems((prev) => ({
//             ...prev,
//             [itemId]: (prev[itemId] || 0) + 1
//         }));

//     };

//     // Remove from cart
//     const removeFromCart = (itemId) => {

//         setCartItems((prev) => {

//             const updatedCart = { ...prev };

//             if (updatedCart[itemId] > 1) {
//                 updatedCart[itemId] -= 1;
//             } else {
//                 delete updatedCart[itemId];
//             }

//             return updatedCart;
//         });

//     };

//     // Calculate total cart amount
//     const getTotalCartAmount = () => {

//         let totalAmount = 0;

//         for (const item in cartItems) {

//             const itemInfo = food_list.find(
//                 (product) => product._id === item
//             );

//             if (itemInfo) {
//                 totalAmount += itemInfo.price * cartItems[item];
//             }

//         }

//         return totalAmount;
//     };

//     const contextValue = {
//         food_list,
//         searchTerm,
//         setSearchTerm,
//         cartItems,
//         setCartItems,
//         addToCart,
//         removeFromCart,
//         getTotalCartAmount,
//         loading,
//         error
//     };

//     return (
//         <StoreContext.Provider value={contextValue}>
//             {props.children}
//         </StoreContext.Provider>
//     );

// };

// export default StoreContextProvider;


import { createContext, useEffect, useState } from "react";

export const StoreContext = createContext(null);

const API_URL = "https://food-delivery-backend-a263.onrender.com";

const StoreContextProvider = (props) => {

    // Load saved cart from localStorage
    const [cartItems, setCartItems] = useState(() => {
        try {
            const savedCart = localStorage.getItem("cartItems");

            return savedCart ? JSON.parse(savedCart) : {};
        } catch (error) {
            console.error("Error loading cart:", error);
            return {};
        }
    });

    // Food items will now come only from MongoDB
    const [food_list, setFoodList] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Save cart to localStorage whenever cart changes
    useEffect(() => {
        try {
            localStorage.setItem(
                "cartItems",
                JSON.stringify(cartItems)
            );
        } catch (error) {
            console.error("Error saving cart:", error);
        }
    }, [cartItems]);


    // Fetch food items from MongoDB only
    useEffect(() => {

        const fetchFoodList = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/api/food/list`
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch food items");
                }

                const data = await response.json();

                if (!data.success || !Array.isArray(data.data)) {
                    throw new Error("Invalid food list response");
                }

                const databaseFoodList = data.data.map((item) => ({
                    ...item,
                    _id: String(item._id),
                    image: `${API_URL}/images/${item.image}`
                }));

                setFoodList(databaseFoodList);

                // Keep only valid MongoDB food IDs in cart
                const validFoodIds = new Set(
                    databaseFoodList.map((item) => item._id)
                );

                setCartItems((prev) => {
                    const updatedCart = {};

                    Object.entries(prev).forEach(([id, quantity]) => {
                        if (
                            validFoodIds.has(id) &&
                            Number.isInteger(Number(quantity)) &&
                            Number(quantity) > 0
                        ) {
                            updatedCart[id] = Number(quantity);
                        }
                    });

                    return updatedCart;
                });

                console.log(
                    "MongoDB food items:",
                    databaseFoodList.length
                );

                console.log(
                    "Valid MongoDB cart IDs:",
                    validFoodIds.size
                );

            } catch (err) {
                console.error("Error fetching food:", err);

                setFoodList([]);
                setError(
                    "Unable to load food items. Please check your backend server."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchFoodList();

    }, []);


    // Add to cart
    const addToCart = (itemId) => {

        setCartItems((prev) => ({
            ...prev,
            [itemId]: (prev[itemId] || 0) + 1
        }));

    };


    // Remove from cart
    const removeFromCart = (itemId) => {

        setCartItems((prev) => {

            const updatedCart = { ...prev };

            if (updatedCart[itemId] > 1) {
                updatedCart[itemId] -= 1;
            } else {
                delete updatedCart[itemId];
            }

            return updatedCart;
        });

    };


    // Calculate total cart amount
    const getTotalCartAmount = () => {

        let totalAmount = 0;

        for (const item in cartItems) {

            const itemInfo = food_list.find(
                (product) => product._id === item
            );

            if (itemInfo) {
                totalAmount +=
                    itemInfo.price * cartItems[item];
            }

        }

        return totalAmount;
    };


    const contextValue = {
        food_list,
        searchTerm,
        setSearchTerm,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        getTotalCartAmount,
        loading,
        error
    };


    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    );

};

export default StoreContextProvider;
