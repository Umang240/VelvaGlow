import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  emailVerified: { type: Boolean, default: false },
  verificationToken: { type: String },
  verificationExpires: { type: Date },

  // RBAC field
  role: { type: String, enum: ["user", "admin"], default: "user" },
}, 
{ timestamps: true });

export default mongoose.models.User || mongoose.model("User", UserSchema);