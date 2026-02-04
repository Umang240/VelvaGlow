import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";

export async function GET() {
  await connectDB();

  const user = await User.create({
    username: "testuser",
    email: "test@example.com",
    password: "plaintext", // tomorrow we’ll hash this
  });

  return new Response(JSON.stringify(user), { status: 201 });
}