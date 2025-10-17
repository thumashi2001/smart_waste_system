import mongoose from "mongoose";
import { config } from "../config/index.js";
import { UserModel } from "../models/User.js";

export async function connectMongo() {
  console.log("Connecting to MongoDB:", config.mongoUri.replace(/\/\/.*@/, "//***:***@"));
  await mongoose.connect(config.mongoUri, { dbName: config.mongoDbName || undefined });
  await UserModel.init(); // ensure indexes (unique email)
  console.log("✅ MongoDB connected successfully");
}
