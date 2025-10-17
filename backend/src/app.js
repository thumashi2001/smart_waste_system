import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { config } from "./config/index.js";

export function createApp({ routes }) {
  const app = express();

  app.use(morgan("dev"));
  app.use(cors({ origin: config.corsOrigin, credentials: true })); // FE origin + cookies
  app.use(express.json());
  app.use(cookieParser());

  app.use("/api/auth", routes.auth);
  app.use("/api/users", routes.users);
  app.use("/api/subscriptions", routes.subscriptions);
  app.use("/api/payments", routes.payments);

  // JSON error handler
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || "Server error" });
  });

  return app;
}
