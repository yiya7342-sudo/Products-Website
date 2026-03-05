import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

export async function GET(
  req: NextRequest,
  context: any          // we don’t care about the precise typing here
) {
  try {
    console.log("context for GET /api/order/[id]:", context);
    await connectDB();

    // unwrap params (promise or object)
    let id: string | undefined;
    if (context?.params) {
      if (context.params instanceof Promise) {
        const p = await context.params;
        id = p.id;
      } else {
        id = context.params.id;
      }
    }
    console.log("extracted id:", id);

    // basic validation
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Missing order id" },
        { status: 400 }
      );
    }
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid order id" },
        { status: 400 }
      );
    }

    const order = await Order.findById(id);

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(order);
  } catch (error: any) {
    console.error("Fetch order error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}