import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Product from "../models/Product.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connect to Mongodb
const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      console.log("[MongoDb] : No MONGODB_URI found in environment. Starting in-memory MongoDB server...");
      const { MongoMemoryServer } = await import("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      console.log(`[MongoDb] : In-memory MongoDB server started at ${mongoUri}`);
    }

    await mongoose.connect(mongoUri, {});
    console.log("[MongoDb] : Connected to MongoDB successfully");

    // Seed database if it is empty
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      const productsPath = path.join(__dirname, "..", "..", "example_data", "Products.json");
      if (fs.existsSync(productsPath)) {
        console.log("[MongoDb] : Seeding initial product data...");
        const productsData = JSON.parse(fs.readFileSync(productsPath, "utf-8"));
        // Use upsert so IDs stay stable across restarts
        for (const p of productsData) {
          await Product.findByIdAndUpdate(p._id, p, { upsert: true, new: true, setDefaultsOnInsert: true });
        }
        console.log(`[MongoDb] : Successfully seeded ${productsData.length} products!`);
      } else {
        console.warn(`[MongoDb Warning] : Seeding skipped because Products.json not found at ${productsPath}`);
      }
    }
  } catch (error) {
    console.error("[MongoDb Error] :", error);
    process.exit(1);
  }
};

export default connectDB;
