import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import Review from "@/models/Review";
import jwt from "jsonwebtoken";
import { wrapAsync } from "@/utils/wrapAsync";

async function addReviewHandler(req: Request) {
  await connectDB();
  const token = (req as any).cookies?.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  const { productId, rating, comment } = await req.json();
  const review = await Review.create({
    productId,
    userId: (decoded as any).id,
    rating,
    comment
  });

  return NextResponse.json({ message: "Review added successfully", review });
}

export const POST = wrapAsync(addReviewHandler);

async function deleteReviewHandler(req: Request) {
  await connectDB();
  const token = (req as any).cookies?.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const reviewId = searchParams.get("id");

  if ((decoded as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
  }

  await Review.findByIdAndDelete(reviewId);
  return NextResponse.json({ message: "Review deleted successfully" });
}

export const DELETE = wrapAsync(deleteReviewHandler);