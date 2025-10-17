// src/repositories/UserRepository.js
import { UserModel } from "../models/User.js";

export class UserRepository {
  async findByEmail(email) {
    return UserModel.findOne({ email }).lean();
  }

  async findById(id) {
    return UserModel.findById(id).lean();
  }

  async create({ name, email, passwordHash, ...rest }) {
    try {
      const doc = await UserModel.create({ name, email, passwordHash, ...rest });
      return doc.toObject();
    } catch (err) {
      if (err?.code === 11000 && err?.keyPattern?.email) {
        const e = new Error("Email is already in use");
        e.status = 409;
        throw e;
      }
      throw err;
    }
  }

  /** Update profile (non-sensitive fields). Returns updated doc as plain object. */
  async update(id, patch) {
    try {
      const doc = await UserModel.findByIdAndUpdate(
        id,
        { $set: patch },
        { new: true, runValidators: true }
      ).lean();
      return doc;
    } catch (err) {
      if (err?.code === 11000 && err?.keyPattern?.email) {
        const e = new Error("Email is already in use");
        e.status = 409;
        throw e;
      }
      throw err;
    }
  }

  /** Update password hash only (used by Change Password flow). */
  async updatePassword(userId, passwordHash) {
    await UserModel.findByIdAndUpdate(
      userId,
      { $set: { passwordHash } },
      { new: false, runValidators: false }
    );
    return true;
  }
}