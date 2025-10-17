// src/middlewares/auth.js
import cookieParser from "cookie-parser";

/**
 * Attach all required parsers (e.g., cookies)
 */
export function attachParsers(app) {
  app.use(cookieParser());
}

/**
 * Middleware to require authentication
 */
export function requireAuth(tokens) {
  return (req, _res, next) => {
    try {
      const raw =
        req.cookies?.token || req.headers.authorization?.replace(/^Bearer\s+/i, "");
      if (!raw) {
        const err = new Error("Unauthorized");
        err.status = 401;
        throw err;
      }

      req.user = tokens.verify(raw);
      next();
    } catch (e) {
      e.status ||= 401;
      next(e);
    }
  };
}
