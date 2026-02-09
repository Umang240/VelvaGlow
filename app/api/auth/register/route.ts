import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import { wrapAsync } from "@/utils/wrapAsync";

async function registerHandler(req: Request) {
  await connectDB();
  const { username, email, password } = await req.json();

  if (!username || !email || !password) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return NextResponse.json({ error: "User already exists" }, { status: 409 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await User.create({ username, email, password: hashedPassword });

  return NextResponse.json(
    { message: "User registered successfully", user: { id: newUser._id, email: newUser.email } },
    { status: 201 }
  );
}

export const POST = wrapAsync(registerHandler);