
import foodModel from "../models/foodModels.js";
import fs from "fs";
import path from "path";

// Add Single Food
const addFood = async (req, res) => {
    try {
        const { name, description, price, category } = req.body;
        const numericPrice = Number(price);

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Food image is required"
            });
        }

        if (
            !name?.trim() ||
            !description?.trim() ||
            !category?.trim() ||
            price === undefined ||
            price === "" ||
            !Number.isFinite(numericPrice) ||
            numericPrice < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid food details and price"
            });
        }

        const food = new foodModel({
            name: name.trim(),
            description: description.trim(),
            price: numericPrice,
            category: category.trim(),
            image: req.file.filename
        });

        await food.save();

        return res.status(201).json({
            success: true,
            message: "Food Added Successfully",
            data: food
        });

    } catch (error) {
        console.log("Add Food Error:", error);

        return res.status(500).json({
            success: false,
            message: "Error adding food"
        });
    }
};

// List All Food
const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({}).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: foods
        });

    } catch (error) {
        console.log("List Food Error:", error);

        return res.status(500).json({
            success: false,
            message: "Error fetching food"
        });
    }
};

// Remove Food
const removeFood = async (req, res) => {
    try {
        const { id } = req.body;

        if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Valid food ID is required"
            });
        }

        const food = await foodModel.findById(id);

        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found"
            });
        }

        await foodModel.findByIdAndDelete(id);

        if (food.image) {
            const imagePath = path.join(
                process.cwd(),
                "uploads",
                path.basename(food.image)
            );

            try {
                await fs.promises.unlink(imagePath);
            } catch (fileError) {
                if (fileError.code !== "ENOENT") {
                    console.error("Image deletion error:", fileError);
                }
            }
        }

        return res.status(200).json({
            success: true,
            message: "Food Removed Successfully"
        });

    } catch (error) {
        console.log("Remove Food Error:", error);

        return res.status(500).json({
            success: false,
            message: "Error removing food"
        });
    }
};

// Bulk Add 32 Food Items
const bulkAddFood = async (req, res) => {
    try {
        const foods = req.body.foods;

        if (!Array.isArray(foods) || foods.length !== 32) {
            return res.status(400).json({
                success: false,
                message: "Exactly 32 food items are required"
            });
        }

        let inserted = 0;
        let skipped = 0;

        for (const item of foods) {
            const { name, description, price, image, category } = item;
            const numericPrice = Number(price);

            if (
                !name?.trim() ||
                !description?.trim() ||
                !category?.trim() ||
                !image ||
                !Number.isFinite(numericPrice) ||
                numericPrice < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid food details: ${name || "Unknown"}`
                });
            }

            const escapedName = name.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const existingFood = await foodModel.findOne({
                name: {
                    $regex: `^${escapedName}$`,
                    $options: "i"
                }
            });

            if (existingFood) {
                skipped++;
                continue;
            }

            await foodModel.create({
                name: name.trim(),
                description: description.trim(),
                price: numericPrice,
                image: path.basename(image),
                category: category.trim()
            });

            inserted++;
        }

        return res.status(200).json({
            success: true,
            message: "Food Migration Completed Successfully",
            inserted,
            skipped,
            total: foods.length
        });

    } catch (error) {
        console.log("Bulk Add Food Error:", error);

        return res.status(500).json({
            success: false,
            message: "Error adding food items"
        });
    }
};

// Export Controllers
export {
    addFood,
    listFood,
    removeFood,
    bulkAddFood
};
