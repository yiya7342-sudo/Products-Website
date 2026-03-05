import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import QuantitySection from "@/components/QuantitySection";
import ImageGallery from "@/components/ImageGallery";

export default async function HomePage() {
  await connectDB();
  const product = await Product.findOne().lean();

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400 text-sm">
        Product not found
      </div>
    );
  }

  const images: string[] = Array.isArray(product.images) ? product.images : [];

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-lg mx-auto px-4 py-8 space-y-6">

        {/* ── Image Gallery ── */}
        <ImageGallery images={images} productName={product.name} />

        {/* ── Name + Stock ── */}
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">
            {product.name}
          </h1>
          {product.stock === 0 ? (
            <span className="flex-shrink-0 text-xs font-medium text-red-500 bg-red-50 px-3 py-1.5 rounded-full">
              Out of Stock
            </span>
          ) : (
            <span className="flex-shrink-0 text-xs font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
              In Stock
            </span>
          )}
        </div>

        {/* ── Price + Free Shipping ── */}
        <div className="flex items-center gap-3">
          <span className="text-3xl font-bold text-gray-900">
            ₹{product.price.toLocaleString("en-IN")}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
            🚚 Free Shipping
          </span>
        </div>

        {/* ── Short Description ── */}
        <p className="text-gray-500 text-sm leading-relaxed">
          {product.description}
        </p>

        {/* ── Divider ── */}
        <hr className="border-gray-100" />

        {/* ── Quantity + Buy Now ── */}
        {product.stock === 0 ? (
          <button
            disabled
            className="w-full bg-gray-100 text-gray-400 py-4 rounded-2xl text-base font-semibold cursor-not-allowed"
          >
            Out of Stock
          </button>
        ) : (
          <QuantitySection stock={product.stock} price={product.price} productId={product._id?.toString()} productName={product.name} />
        )}

        {/* ── Long Description ── */}
        {product.longDescription && (
          <div className="pt-2 space-y-3">
            <h2 className="text-base font-semibold text-gray-900">About this product</h2>
            <p className="text-gray-500 text-sm leading-relaxed whitespace-pre-line">
              {product.longDescription}
            </p>
          </div>
        )}

      </div>
    </div>
  );
}