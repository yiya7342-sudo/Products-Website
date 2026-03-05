import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    console.log("Order API hit");
    await connectDB();

    const body = await req.json();

    const order = await Order.create({
      ...body,
      status: "PENDING",
      createdAt: new Date(),
    });

    console.log("Created Order ID:", order._id);

    return NextResponse.json({
      success: true,
      orderId: order._id.toString(), // 🔥 IMPORTANT
    });

  } catch (error: any) {
    console.error("FULL ORDER ERROR:", error);
    console.error("ERROR MESSAGE:", error?.message);

    return NextResponse.json(
      { success: false, message: error?.message || "Order failed" },
      { status: 500 }
    );
  }
}