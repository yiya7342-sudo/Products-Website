"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const qty = Number(searchParams.get("qty")) || 1;
  const productId = searchParams.get("productId");
  const productName = searchParams.get("productName");
  const router = useRouter();

  const [product, setProduct] = useState<any>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);

  const price = product?.price || 999;
  const totalAmount = price * qty;

  useEffect(() => {
    const fetchProduct = async () => {
      if (!productId) {
        setLoadingProduct(false);
        return;
      }
      try {
        const res = await fetch(`/api/product/${productId}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);
        }
      } catch (err) {
        console.error("Error fetching product:", err);
      } finally {
        setLoadingProduct(false);
      }
    };
    fetchProduct();
  }, [productId]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    line1: "",
    line2: "",
    pincode: "",
    city: "",
    state: "",
    country: "India",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const name = e.target.name;
    const value = e.target.value;

    // When pincode changes, keep digits only and trigger lookup when 6 digits provided
    if (name === "pincode") {
      const digits = value.replace(/\D/g, "").slice(0, 6);
      setForm(prev => ({
        ...prev,
        pincode: digits,
        ...(digits.length === 6 ? {} : { city: "", state: "" }),
      }));
      if (digits.length === 6) {
        fetchPincodeDetails(digits);
      }
      return;
    }

    setForm({ ...form, [name]: value });
  };

  // Fetch city & state for a valid 6-digit Indian pincode
  const fetchPincodeDetails = async (pincode: string) => {
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      if (!res.ok) return;
      const json = await res.json();
      const data = Array.isArray(json) ? json[0] : json;
      if (data && data.Status === "Success" && Array.isArray(data.PostOffice) && data.PostOffice.length > 0) {
        const office = data.PostOffice[0];
        setForm(prev => ({
          ...prev,
          city: office.District || office.Name || prev.city,
          state: office.State || prev.state,
        }));
      }
    } catch (err) {
      console.error("Failed to fetch pincode details:", err);
    }
  };

  const handleProceed = async () => {
    if (!form.name || !form.mobile || !form.line1 || !form.pincode || !form.city || !form.state) {
      alert("Please fill all required fields.");
      return;
    }

    // Validate pincode: must be numeric and contain exactly 6 digits
    const digitsOnlyPincode = form.pincode.replace(/\D/g, "");
    if (digitsOnlyPincode.length !== 6) {
      alert("Pincode must be numeric and contain exactly 6 digits.");
      return;
    }

    // Validate phone: must be numeric and contain 10 digits
    const digitsOnlyPhone = form.mobile.replace(/\D/g, "");
    if (digitsOnlyPhone.length !== 10) {
      alert("Phone number must be numeric and contain 10 digits.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name,
          email: form.email,
          phone: digitsOnlyPhone,
          address: `${form.line1},${form.line2}, ${form.city}, ${form.state} - ${form.pincode}, ${form.country}`,
          products: [
            {
              productId: productId,
              name: product?.name || productName,
              price: price,
              quantity: qty,
            },
          ],
          totalAmount,
        }),
      });

      // 🔥 VERY IMPORTANT
      const data = await res.json();
      if (res.ok && data.success) {
        console.log("Redirecting with orderId:", data.orderId);
        router.push(`/payment?orderId=${data.orderId}`);
      }

      console.log("Status:", res.status);
      console.log("Response Data:", data);

      if (!res.ok) {
        console.error("Backend Error:", data);
        alert("Order failed. Check console.");
        setLoading(false);
        return;
      }

      console.log("Order created successfully:", data);

      if (data.success) {
        alert("Order created! Redirecting to payment...");
      }

      setLoading(false);

    } catch (err) {
      console.error("Frontend Error:", err);
      alert("Something went wrong. Check console.");
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-10 space-y-5">

        <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>

        {/* ── Section 1: Personal Info ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Name */}
          <div className="px-5 py-4 border-b border-gray-100">
            <label className="block text-xs font-medium text-gray-400 mb-1">
              Name <span className="text-red-400">*</span>
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
            />
          </div>

          {/* Email */}
          <div className="px-5 py-4 border-b border-gray-100">
            <label className="block text-xs font-medium text-gray-400 mb-1">
              Email
            </label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="john@email.com"
              className="w-full text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
            />
          </div>

          {/* Mobile */}
          <div className="px-5 py-4">
            <label className="block text-xs font-medium text-gray-400 mb-1">
              Mobile Number <span className="text-red-400">*</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">+91</span>
              <input
                name="mobile"
                type="tel"
                value={form.mobile}
                onChange={handleChange}
                placeholder="98765 43210"
                className="flex-1 text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* ── Section 2: Shipping Address ── */}
        <div>
          <h2 className="text-sm font-semibold text-gray-900 mb-3 px-1">Shipping Address</h2>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Line 1 */}
            <div className="px-5 py-4 border-b border-gray-100">
              <label className="block text-xs font-medium text-gray-400 mb-1">
                House / Flat / Floor <span className="text-red-400">*</span>
              </label>
              <input
                name="line1"
                value={form.line1}
                onChange={handleChange}
                placeholder="House no., Road name"
                className="w-full text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
              />
            </div>

            {/* Line 2 */}
            <div className="px-5 py-4 border-b border-gray-100">
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Area &amp; Landmark
              </label>
              <input
                name="line2"
                value={form.line2}
                onChange={handleChange}
                placeholder="Area name, Landmark"
                className="w-full text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
              />
            </div>

            {/* Pincode + City */}
            <div className="grid grid-cols-2 border-b border-gray-100">
              <div className="px-5 py-4 border-r border-gray-100">
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  Pincode <span className="text-red-400">*</span>
                </label>
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="400001"
                  maxLength={6}
                  className="w-full text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
                />
              </div>
              <div className="px-5 py-4">
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  City <span className="text-red-400">*</span>
                </label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Mumbai"
                  className="w-full text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
                />
              </div>
            </div>

            {/* State + Country */}
            <div className="grid grid-cols-2">
              <div className="px-5 py-4 border-r border-gray-100">
                <label className="block text-xs font-medium text-gray-400 mb-1">
                  State <span className="text-red-400">*</span>
                </label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="Maharashtra"
                  className="w-full text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
                />
              </div>
              <div className="px-5 py-4">
                <label className="block text-xs font-medium text-gray-400 mb-1">Country</label>
                <input
                  name="state"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="India"
                  className="w-full text-sm text-gray-900 placeholder-gray-300 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Pay Button ── */}
        <button
          onClick={handleProceed}
          disabled={loading}
          className="w-full bg-black hover:bg-gray-900 active:scale-95 disabled:opacity-60 text-white py-4 rounded-2xl font-semibold text-base transition-all duration-150 flex items-center justify-center gap-2 shadow-lg shadow-gray-300"
        >
          {loading ? "Processing..." : (
            <>
              <span>Proceed to Pay</span>
              <svg width="20" height="20" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="48" height="48" rx="10" fill="white" />
                <path d="M24 6C14.06 6 6 14.06 6 24C6 33.94 14.06 42 24 42C33.94 42 42 33.94 42 24C42 14.06 33.94 6 24 6Z" fill="#5f259f" />
                <path d="M31.5 17.5H28.2C27.8 17.5 27.5 17.7 27.3 18L21.5 27.5H19.5C18.7 27.5 18 28.2 18 29C18 29.8 18.7 30.5 19.5 30.5H22.8C23.2 30.5 23.5 30.3 23.7 30L29.5 20.5H31.5C32.3 20.5 33 19.8 33 19C33 18.2 32.3 17.5 31.5 17.5Z" fill="white" />
                <path d="M22.5 17.5H19C18.2 17.5 17.5 18.2 17.5 19V29C17.5 29.8 18.2 30.5 19 30.5C19.8 30.5 20.5 29.8 20.5 29V23.5L24.5 17.5H22.5Z" fill="white" />
              </svg>
            </>
          )}
        </button>

      </div>
    </div>
  );
}