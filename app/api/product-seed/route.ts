import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";

export async function GET() {
    try {
        await connectDB();

        const existingProduct = await Product.findOne();
        if (existingProduct) {
            return NextResponse.json({ message: "Product already exists" });
        }

  const product = await Product.create({
  name: "Super Fitness Band",
  price: 999,
  description: "Best fitness band ever",
  images: [
    "https://res.cloudinary.com/dionfajm4/image/upload/v1772209314/294abf8c7ad185d8e61afe4ef260b7a3.jpg_v7jker.jpg",
    "https://res.cloudinary.com/dionfajm4/image/upload/v1772209314/8d8f58205f5af5ac7b6df35b1cc6a900.jpg_cnltgx.jpg",
    "https://res.cloudinary.com/dionfajm4/image/upload/v1772209314/1cc92245b2d337f1c6254cbd437d4717.jpg_yt9vla.jpg",
    "https://res.cloudinary.com/dionfajm4/image/upload/v1772209314/983aea420c58ac4860b5e390dbd413f2.jpg_eizjqb.jpg"
  ],
  stock: 100,
});

        return NextResponse.json({
            message: "Product created successfully ✅",
            product,
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Something went wrong ❌" },
            { status: 500 }
        );
    }
}