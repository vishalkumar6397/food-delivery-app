// import React, { useContext } from "react";
// import "./FoodDisplay.css";
// import { StoreContext } from "../../context/StoreContext";
// import FoodItem from "../FoodItem/FoodItem";

// const FoodDisplay = ({ category }) => {
//     const { food_list, loading, error } = useContext(StoreContext);

//     // Show all dishes when category is All
//     const filteredFoodList = food_list.filter((item) => {
//         return category === "All" || category === item.category;
//     });

//     return (
//         <div className="food-display" id="food-display">
//             <h2>Top dishes near you</h2>

//             {loading && (
//                 <p className="food-display-message">
//                     Loading dishes...
//                 </p>
//             )}

//             {!loading && error && (
//                 <p className="food-display-message">
//                     {error}
//                 </p>
//             )}

//             {!loading && !error && filteredFoodList.length === 0 && (
//                 <p className="food-display-message">
//                     No dishes found. Please select All.
//                 </p>
//             )}

//             {!loading && !error && filteredFoodList.length > 0 && (
//                 <div className="food-display-list">
//                     {filteredFoodList.map((item) => (
//                         <FoodItem
//                             key={item._id}
//                             id={item._id}
//                             name={item.name}
//                             description={item.description}
//                             price={item.price}
//                             image={item.image}
//                         />
//                     ))}
//                 </div>
//             )}
//         </div>
//     );
// };

// export default FoodDisplay;

import React, { useContext } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";

const FoodDisplay = ({ category = "All" }) => {
    const {
        food_list,
        loading,
        error,
        searchTerm
    } = useContext(StoreContext);

    const normalize = (value) =>
        String(value || "").trim().toLowerCase();

    const filteredFoodList = food_list.filter((item) => {
        const selectedCategory = normalize(category);
        const itemCategory = normalize(item.category);
        const search = normalize(searchTerm);

        const categoryMatch =
            selectedCategory === "all" ||
            selectedCategory === "" ||
            selectedCategory === itemCategory;

        const searchMatch =
            normalize(item.name).includes(search) ||
            normalize(item.description).includes(search) ||
            itemCategory.includes(search);

        return categoryMatch && searchMatch;
    });

    return (
        <div className="food-display" id="food-display">
            <h2>Top dishes near you</h2>

            {loading && (
                <p className="food-display-message">
                    Loading dishes...
                </p>
            )}

            {!loading && error && (
                <p className="food-display-message">
                    {error}
                </p>
            )}

            {!loading && !error && filteredFoodList.length > 0 && (
                <div className="food-display-list">
                    {filteredFoodList.map((item) => (
                        <FoodItem
                            key={item._id}
                            id={item._id}
                            name={item.name}
                            description={item.description}
                            price={item.price}
                            image={item.image}
                        />
                    ))}
                </div>
            )}

            {!loading && !error && filteredFoodList.length === 0 && (
                <p className="food-display-message">
                    {searchTerm
                        ? `No dishes found for "${searchTerm}".`
                        : `No dishes found in "${category}" category. Select All to see every dish.`}
                </p>
            )}
        </div>
    );
};

export default FoodDisplay;
