import jwt from "jsonwebtoken";
import { ITokenManager } from "../core/ports/ITokenManager.js";
import { config } from "../config/index.js";

export class JwtTokenManager extends ITokenManager {
  sign(payload, opts = {}) {
    return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn, ...opts });
  }
  verify(token) { return jwt.verify(token, config.jwt.secret); }
}
