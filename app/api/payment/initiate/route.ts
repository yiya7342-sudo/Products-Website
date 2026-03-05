import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { orderId } = await req.json();

    const order = await Order.findById(orderId);

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    const merchantTransactionId = "TXN_" + Date.now();

    // 🔹 Update order with transaction ID
    order.merchantTransactionId = merchantTransactionId;
    await order.save();

    const payload = {
      merchantId: process.env.PHONEPE_MERCHANT_ID,
      merchantTransactionId,
      merchantUserId: order._id.toString(),
      amount: order.totalAmount * 100,
      redirectUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/status?orderId=${order._id}`,
      redirectMode: "POST",
      callbackUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/api/payment/callback`,
      mobileNumber: order.phone,
      paymentInstrument: {
        type: "PAY_PAGE",
      },
    };

    const base64Payload = Buffer.from(
      JSON.stringify(payload)
    ).toString("base64");

    const stringToHash =
      base64Payload + "/pg/v1/pay" + process.env.PHONEPE_SALT_KEY;

    const sha256 = crypto
      .createHash("sha256")
      .update(stringToHash)
      .digest("hex");

    const xVerify =
      sha256 + "###" + process.env.PHONEPE_SALT_INDEX;

    const url =
      process.env.PHONEPE_ENV === "PROD"
        ? "https://api.phonepe.com/apis/hermes/pg/v1/pay"
        : "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/pay";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-VERIFY": xVerify,
      },
      body: JSON.stringify({ request: base64Payload }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("PhonePe error:", data);
      return NextResponse.json(
        { success: false, message: "Payment failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      paymentUrl:
        data.data.instrumentResponse.redirectInfo.url,
    });

  } catch (error: any) {
    console.error("Payment initiation error:", error);
    return NextResponse.json(
      { success: false, message: "Payment failed" },
      { status: 500 }
    );
  }
}