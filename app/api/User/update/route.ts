import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { wrapAsync } from "@/utils/wrapAsync";

async function updateProfileHandler(req: Request) {
  await connectDB();

  // Extract token from cookies
  const token = (req as any).cookies?.get("token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify token
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET!);
  } catch (error) {
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
  }

  const { username, email, password } = await req.json();

  const updates: any = {};
  if (username) updates.username = username;
  if (email) updates.email = email;
  if (password) updates.password = await bcrypt.hash(password, 10);

  const updatedUser = await User.findByIdAndUpdate(
    (decoded as any).id,
    updates,
    { new: true }
  ).select("-password");

  if (!updatedUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    message: "Profile updated successfully",
    user: updatedUser,
  });
}

export const PUT = wrapAsync(updateProfileHandler);