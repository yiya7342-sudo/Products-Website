"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function PaymentPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const orderId = searchParams.get("orderId");

    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);

    useEffect(() => {
        if (!orderId) return;
        const fetchOrder = async () => {
            try {
                const res = await fetch(`/api/order/${orderId}`);
                const data = await res.json();
                if (!res.ok) { alert("Order not found"); router.push("/"); return; }
                setOrder(data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [orderId]);
    const handlePayment = async () => {
        setPaying(true);

        try {
            const res = await fetch("/api/payment/initiate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId }),
            });

            const data = await res.json();

            console.log("Payment API response:", data);

            if (!res.ok || !data.success) {
                alert(data.message || "Payment initiation failed");
                setPaying(false);
                return;
            }

            if (!data.paymentUrl) {
                alert("Payment URL not received");
                setPaying(false);
                return;
            }

            window.location.href = data.paymentUrl;

        } catch (e) {
            console.error("Payment error:", e);
            alert("Something went wrong");
            setPaying(false);
        }
    };
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-gray-600 animate-spin" />
                    <p className="text-sm text-gray-400">Loading your order...</p>
                </div>
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-lg mx-auto px-4 py-10 space-y-5">

                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Order Summary</h1>
                    <p className="text-xs text-gray-400 mt-1">Order #{orderId?.slice(-8).toUpperCase()}</p>
                </div>

                {/* Customer Info */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-5 py-3 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Customer</p>
                    </div>

                    <div className="divide-y divide-gray-100">
                        <div className="flex items-center justify-between px-5 py-3.5">
                            <span className="text-xs text-gray-400">Name</span>
                            <span className="text-sm font-medium text-gray-900">{order.customerName}</span>
                        </div>
                        {order.email && (
                            <div className="flex items-center justify-between px-5 py-3.5">
                                <span className="text-xs text-gray-400">Email</span>
                                <span className="text-sm text-gray-700">{order.email}</span>
                            </div>
                        )}
                        <div className="flex items-center justify-between px-5 py-3.5">
                            <span className="text-xs text-gray-400">Phone</span>
                            <span className="text-sm text-gray-700">{order.phone}</span>
                        </div>
                        <div className="flex items-start justify-between px-5 py-3.5 gap-6">
                            <span className="text-xs text-gray-400 mt-0.5 shrink-0">Address</span>
                            <span className="text-sm text-gray-700 text-right leading-relaxed">{order.address}</span>
                        </div>
                    </div>
                </div>

                {/* Products */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-5 py-3 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Products</p>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {order.products.map((item: any, index: number) => (
                            <div key={index} className="flex items-center justify-between px-5 py-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity} × ₹{item.price.toLocaleString("en-IN")}</p>
                                </div>
                                <span className="text-sm font-semibold text-gray-900">
                                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Shipping + Total */}
                    <div className="px-5 py-4 bg-gray-50 border-t border-gray-100 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">Shipping</span>
                            <span className="text-sm font-medium text-emerald-600">Free</span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                            <span className="text-base font-semibold text-gray-900">Total</span>
                            <span className="text-xl font-bold text-gray-900">
                                ₹{order.totalAmount.toLocaleString("en-IN")}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Pay Button */}
                <button
                    onClick={handlePayment}
                    disabled={paying}
                    className="w-full bg-[#5f259f] hover:bg-[#4e1d86] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-semibold text-base transition-all duration-150 flex items-center justify-center gap-2.5 shadow-lg shadow-purple-200"
                >
                    {paying ? (
                        <>
                            <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                            <span>Redirecting...</span>
                        </>
                    ) : (
                        <>
                            <span>Proceed to Pay</span>
                            <svg width="22" height="22" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect width="48" height="48" rx="10" fill="white" />
                                <path d="M24 6C14.06 6 6 14.06 6 24C6 33.94 14.06 42 24 42C33.94 42 42 33.94 42 24C42 14.06 33.94 6 24 6Z" fill="#5f259f" />
                                <path d="M31.5 17.5H28.2C27.8 17.5 27.5 17.7 27.3 18L21.5 27.5H19.5C18.7 27.5 18 28.2 18 29C18 29.8 18.7 30.5 19.5 30.5H22.8C23.2 30.5 23.5 30.3 23.7 30L29.5 20.5H31.5C32.3 20.5 33 19.8 33 19C33 18.2 32.3 17.5 31.5 17.5Z" fill="white" />
                                <path d="M22.5 17.5H19C18.2 17.5 17.5 18.2 17.5 19V29C17.5 29.8 18.2 30.5 19 30.5C19.8 30.5 20.5 29.8 20.5 29V23.5L24.5 17.5H22.5Z" fill="white" />
                            </svg>
                        </>
                    )}
                </button>

                <p className="text-center text-xs text-gray-400 pb-4">🔒 Secure payment via PhonePe</p>

            </div>
        </div>
    );
}