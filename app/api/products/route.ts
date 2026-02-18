import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongoose";
import Product from "@/models/Product";
import jwt from "jsonwebtoken";
import { wrapAsync } from "@/utils/wrapAsync";

async function addProductHandler(req: Request) {
  await connectDB();

  const token = (req as any).cookies?.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  if ((decoded as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
  }

  const { name, description, price, category, ingredients } = await req.json();
  const product = await Product.create({ name, description, price, category, ingredients });

  return NextResponse.json({ message: "Product added successfully", product });
}

export const POST = wrapAsync(addProductHandler);

async function getProductsHandler() {
  await connectDB();
  const products = await Product.find();
  return NextResponse.json({ products });
}

export const GET = wrapAsync(getProductsHandler);

async function updateProductHandler(req: Request) {
  await connectDB();

  const token = (req as any).cookies?.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  if ((decoded as any).role !== "admin") {
    return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("id");
  const body = await req.json();

  const product = await Product.findByIdAndUpdate(productId, body, { new: true });
  return NextResponse.json({ message: "Product updated successfully", product });
}

export const PUT = wrapAsync(updateProductHandler);