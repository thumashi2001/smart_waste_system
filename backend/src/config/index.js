import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGODB_URI,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5174",
  jwt: {
    secret: process.env.JWT_SECRET, // 👈 must match the .env key
    expiresIn: "7d",
  },
};
