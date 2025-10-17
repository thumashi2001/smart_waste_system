import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name:      { type: String, required: true },
    email:     { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    phone:     { type: String },
    address:   { type: String },
    city:      { type: String },
    postal:    { type: String },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

// Important: make sure the unique index exists in Mongo
UserSchema.index({ email: 1 }, { unique: true });

export const UserModel = mongoose.model("User", UserSchema);
