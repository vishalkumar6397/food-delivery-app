
import mongoose from "mongoose";
import dotenv from "dotenv";
import foodModel from "./models/foodModels.js";

dotenv.config();

const description =
    "Food provides essential nutrients for overall health and well-being";

const foods = [
    { name: "Greek salad", price: 12, category: "Salad", image: "food_1.png" },
    { name: "Veg salad", price: 18, category: "Salad", image: "food_2.png" },
    { name: "Clover Salad", price: 16, category: "Salad", image: "food_3.png" },
    { name: "Chicken Salad", price: 24, category: "Salad", image: "food_4.png" },

    { name: "Lasagna Rolls", price: 14, category: "Rolls", image: "food_5.png" },
    { name: "Peri Peri Rolls", price: 12, category: "Rolls", image: "food_6.png" },
    { name: "Chicken Rolls", price: 20, category: "Rolls", image: "food_7.png" },
    { name: "Veg Rolls", price: 15, category: "Rolls", image: "food_8.png" },

    { name: "Ripple Ice Cream", price: 14, category: "Deserts", image: "food_9.png" },
    { name: "Fruit Ice Cream", price: 22, category: "Deserts", image: "food_10.png" },
    { name: "Jar Ice Cream", price: 10, category: "Deserts", image: "food_11.png" },
    { name: "Vanilla Ice Cream", price: 12, category: "Deserts", image: "food_12.png" },

    { name: "Chicken Sandwich", price: 12, category: "Sandwich", image: "food_13.png" },
    { name: "Vegan Sandwich", price: 18, category: "Sandwich", image: "food_14.png" },
    { name: "Grilled Sandwich", price: 16, category: "Sandwich", image: "food_15.png" },
    { name: "Bread Sandwich", price: 24, category: "Sandwich", image: "food_16.png" },

    { name: "Cup Cake", price: 14, category: "Cake", image: "food_17.png" },
    { name: "Vegan Cake", price: 12, category: "Cake", image: "food_18.png" },
    { name: "Butterscotch Cake", price: 20, category: "Cake", image: "food_19.png" },
    { name: "Sliced Cake", price: 15, category: "Cake", image: "food_20.png" },

    { name: "Garlic Mushroom", price: 14, category: "Pure Veg", image: "food_21.png" },
    { name: "Fried Cauliflower", price: 22, category: "Pure Veg", image: "food_22.png" },
    { name: "Mix Veg Pulao", price: 10, category: "Pure Veg", image: "food_23.png" },
    { name: "Rice Zucchini", price: 12, category: "Pure Veg", image: "food_24.png" },

    { name: "Cheese Pasta", price: 12, category: "Pasta", image: "food_25.png" },
    { name: "Tomato Pasta", price: 18, category: "Pasta", image: "food_26.png" },
    { name: "Creamy Pasta", price: 16, category: "Pasta", image: "food_27.png" },
    { name: "Chicken Pasta", price: 24, category: "Pasta", image: "food_28.png" },

    { name: "Buttter Noodles", price: 14, category: "Noodles", image: "food_29.png" },
    { name: "Veg Noodles", price: 12, category: "Noodles", image: "food_30.png" },
    { name: "Somen Noodles", price: 20, category: "Noodles", image: "food_31.png" },
    { name: "Cooked Noodles", price: 15, category: "Noodles", image: "food_32.png" }
];

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const seedFoods = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from backend/.env");
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected Successfully");

        let inserted = 0;
        let skipped = 0;

        for (const item of foods) {
            const existingFood = await foodModel.findOne({
                name: {
                    $regex: `^${escapeRegex(item.name.trim())}$`,
                    $options: "i"
                }
            });

            if (existingFood) {
                console.log(`Skipped existing food: ${item.name}`);
                skipped++;
                continue;
            }

            await foodModel.create({
                ...item,
                description
            });

            console.log(`Added: ${item.name}`);
            inserted++;
        }

        console.log("\nFood Migration Completed!");
        console.log(`Total items: ${foods.length}`);
        console.log(`Inserted: ${inserted}`);
        console.log(`Skipped: ${skipped}`);

    } catch (error) {
        console.error("Food Migration Error:", error);
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB Disconnected");
    }
};

seedFoods();
