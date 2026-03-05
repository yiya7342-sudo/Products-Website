"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function QuantitySection({
  stock,
  price,
  productId,
  productName,
}: {
  stock: number;
  price: number;
  productId?: string;
  productName?: string;
}) {
  const [qty, setQty] = useState(1);
  const router = useRouter();

  const increase = () => { if (qty < stock) setQty(qty + 1); };
  const decrease = () => { if (qty > 1) setQty(qty - 1); };

  const handleBuyNow = () => {
    router.push(`/checkout?qty=${qty}&productId=${productId}&productName=${encodeURIComponent(productName || '')}`);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Quantity Selector */}
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-gray-600">Quantity</span>
        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={decrease}
            disabled={qty === 1}
            className="w-10 h-10 flex items-center justify-center text-lg font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            −
          </button>
          <span className="w-10 text-center text-sm font-semibold text-gray-900">
            {qty}
          </span>
          <button
            onClick={increase}
            disabled={qty === stock}
            className="w-10 h-10 flex items-center justify-center text-lg font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            +
          </button>
        </div>
        <span className="text-xs text-gray-400">{stock} available</span>
      </div>

      {/* Total */}
      {qty > 1 && (
        <p className="text-sm text-gray-500">
          Total:{" "}
          <span className="font-semibold text-gray-800">
            ₹{(price * qty).toLocaleString("en-IN")}
          </span>
        </p>
      )}

      {/* Buy Now Button */}
      <button
        onClick={handleBuyNow}
        className="w-full bg-black text-white py-4 rounded-2xl text-base font-semibold tracking-wide hover:bg-gray-800 active:scale-95 transition-all duration-150"
      >
        Buy Now
      </button>
    </div>
  );
}