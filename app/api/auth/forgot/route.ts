import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import crypto from "crypto";
import { wrapAsync } from "@/utils/wrapAsync";

async function forgotPasswordHandler(req: Request) {
  await connectDB();
  const { email } = await req.json();

  const user = await User.findOne({ email });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
  await user.save();

  // In real app: send email with reset link
  const resetLink = `${process.env.NEXT_PUBLIC_BASE_URL}/reset?token=${resetToken}`;

  return NextResponse.json({ message: "Reset link generated", resetLink });
}

export const POST = wrapAsync(forgotPasswordHandler);