import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { wrapAsync } from "@/utils/wrapAsync";

async function profileHandler(req: Request) {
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

  // Fetch user
  const user = await User.findById((decoded as any).id).select("-password");
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    message: "Profile fetched successfully",
    user,
  });
}

export const GET = wrapAsync(profileHandler);