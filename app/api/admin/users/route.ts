import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import jwt from "jsonwebtoken";
import { wrapAsync } from "@/utils/wrapAsync";

async function getAllUsersHandler(req: Request) {
  await connectDB();

  const token = (req as any).cookies?.get("token")?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET!);
  } catch (error) {
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
  }

  if ((decoded as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
  }

  const users = await User.find().select("-password");
  return NextResponse.json({ users });
}

export const GET = wrapAsync(getAllUsersHandler);