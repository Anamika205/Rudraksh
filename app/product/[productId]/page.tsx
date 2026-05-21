"use client";

import Image from "next/image";
import { useState, useEffect, use } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import { api } from "../../../lib/api";
import Footer from "@/app/components/Footer";

export default function ProductDetailPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = use(params);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [product, setProduct] = useState<any>(null);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.getProductById(productId)
      .then((res) => {
        if (res.success) setProduct(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("API Error:", err);
        setLoading(false);
      });
    const token = localStorage.getItem("token");
    if (token) {
      api.getWishlist(token).then((res) => {
        if (res.success) {
          const found = res.data?.some((item: any) => {
            const id = item.productId?._id || item.productId;
            return id === productId;
          });
          setIsWishlisted(!!found);
        }
      });
    }
  }, [productId]);

  useEffect(() => {
    setSelectedImage(0);
  }, [selectedVariant]);

  if (loading) return (
    <div className="bg-[#fff2df] min-h-screen">
      <div className="flex items-center justify-center py-40">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-700 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="bg-[#fff2df] min-h-screen">
      <Navbar />
      <div className="text-center py-20">
        <p className="text-gray-600">Product not found</p>
        <Link href="/category" className="text-amber-700 underline mt-4 inline-block">Back to Categories</Link>
      </div>
    </div>
  );

  return (
    <div className="bg-[#fff2df] min-h-screen">
        <Navbar/>
      {/* Breadcrumb */}
      <div className="bg-amber-700 text-white px-6 py-2 text-sm">
        <Link href="/" className="hover:underline">Home</Link>
        <span> / </span>
        <Link href="/category" className="hover:underline">Category</Link>
        <span> / </span>
        <span>{product.productname}</span>
      </div>

      {/* Product Detail Section */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-lg p-8 shadow-sm mb-8">
          {/* Left: Product Image */}
          <div className="flex gap-4">
            <div className="flex flex-col gap-2">
              {product.variants[selectedVariant]?.images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 h-16 rounded border-2 overflow-hidden ${
                    selectedImage === idx ? "border-amber-600" : "border-gray-300"
                  }`}
                >
                  <img src={`http://localhost:4000/${img}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex-1 flex flex-col gap-4">
              <div className="relative w-full h-96 rounded-lg overflow-hidden border-2 border-amber-200">
                <img
                  src={`http://localhost:4000/${product.variants[selectedVariant]?.images[selectedImage]}`}
                  alt={product.productname}
                  className="w-full h-full object-cover"
                />
              </div>
              {product.variants.length > 1 && (
                <div className="flex gap-2">
                  {product.variants.map((variant: any, idx: number) => (
                    <button
                      key={variant._id}
                      onClick={() => setSelectedVariant(idx)}
                      className={`px-4 py-2 rounded border ${
                        selectedVariant === idx ? "border-amber-600 bg-amber-50" : "border-gray-300"
                      }`}
                    >
                      Size {variant.size}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Product Info */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.productname}</h1>
            <p className="text-sm text-gray-600 mb-2">{product.producttype}</p>
            
            {/* Rating */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-lg">{"⭐".repeat(Math.floor(product.rating))}</span>
              <span className="text-sm text-gray-600">({product.reviews?.length || 0} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-4xl font-bold text-amber-700">₹{product.price}</span>
              {product.discountPrice && <span className="text-xl text-gray-400 line-through">₹{product.discountPrice}</span>}
            </div>

            {/* Description */}
            <p className="text-gray-700 mb-6">{product.productdetails}</p>

            {/* Quantity & Add to Cart */}
            <div className="flex gap-4 mb-8">
              <div className="flex items-center border border-gray-300 rounded-lg text-gray-700">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-2 hover:bg-gray-100">-</button>
                <span className="px-4">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-2 hover:bg-gray-100">+</button>
              </div>
              <button
                onClick={async () => {
                  const token = localStorage.getItem("token");
                  if (!token) {
                    alert("Please login first");
                    window.location.href = "/login";
                    return;
                  }
                  const res = await api.addToCart(token, {
                    productId: product._id,
                    action: "increment",
                    quantity,
                    size: product.variants[selectedVariant].size
                  });
                  if (res.success) {
                    alert("Added to cart successfully!");
                    window.location.reload();
                  } else {
                    alert(res.message || "Failed to add to cart");
                  }
                }}
                className="flex-1 bg-amber-600 text-white py-3 rounded-lg font-bold hover:bg-amber-700"
              >
                Add to Cart
              </button>
              <button
                onClick={async () => {
                  const token = localStorage.getItem("token");
                  if (!token) {
                    alert("Please login first");
                    window.location.href = "/login";
                    return;
                  }
                  const res = await api.buyNow(token, {
                    productId: product._id,
                    quantity,
                    size: product.variants[selectedVariant].size
                  });
                  if (res.success) {
                    localStorage.setItem("buynowData", JSON.stringify({ ...res.data, _source: "BUYNOW" }));
                    window.location.href = "/checkout";
                  } else {
                    alert(res.message || "Failed");
                  }
                }}
                className="flex-1 bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-gray-800"
              >
                Buy Now
              </button>
            </div>

            {/* Share buttons */}
            <div className="flex gap-4 pt-4 border-t border-gray-200">
              <button
                onClick={async () => {
                  const token = localStorage.getItem("token");
                  if (!token) { alert("Please login first"); window.location.href = "/login"; return; }
                  const newVal = !isWishlisted;
                  const res = await api.addToWishlist(token, product._id, newVal);
                  if (res.success) setIsWishlisted(newVal);
                  else alert(res.message || "Failed");
                }}
                className="text-gray-700 hover:text-amber-700"
              >
                {isWishlisted ? "❤️" : "🤍"} Wishlist
              </button>
              <button className="flex items-center gap-2 text-gray-700 hover:text-amber-700">📤 Share</button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <div className="flex gap-6 border-b border-gray-200 mb-6">
            {["description", "features", "details"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-2 capitalize font-medium ${
                  activeTab === tab
                    ? "text-amber-700 border-b-2 border-amber-700"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {tab === "description" ? "Product Description" : tab === "features" ? "Features" : "Product Details"}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "description" && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Product Description</h3>
              <p className="text-gray-700">{product.description}</p>
            </div>
          )}

          {activeTab === "features" && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Features</h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(product.feature).map(([key, value]) => (
                  <div key={key} className="border-b border-gray-200 pb-2">
                    <p className="text-sm text-gray-600 capitalize">{key}</p>
                    <p className="text-gray-900 font-medium">{value as string}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "details" && (
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Product Details</h3>
              <div className="space-y-2">
                <p><span className="font-semibold">Stock:</span> {product.stock}</p>
                <p><span className="font-semibold">Category:</span> {product.categoryId?.categoryname}</p>
                <p><span className="font-semibold">Product Type:</span> {product.producttype}</p>
              </div>
            </div>
          )}
        </div>

        {/* Customer Feedback */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Our Customers Feedback</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {product.reviews?.length > 0 ? product.reviews.map((review: any) => (
              <div key={review._id} className="border border-amber-200 rounded-lg p-4">
                <p className="text-sm mb-2">{"⭐".repeat(review.rating)}</p>
                <p className="text-gray-700 text-sm mb-3">{review.comment}</p>
                <p className="font-semibold text-gray-900 text-sm">{review.name}</p>
              </div>
            )) : <p className="text-gray-600">No reviews yet</p>}
          </div>
        </div>

        {/* Authenticity Section */}
        <div className="bg-white rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authenticity is every Crackdown</h2>
          <p className="text-gray-700">
            We guarantee 100% authenticity for all our products. Each item is carefully selected and blessed by spiritual experts. Your satisfaction and spiritual growth are our priority.
          </p>
        </div>

        {/* Similar Products */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Similar Products</h2>
            <Link href={`/category/${product.categoryId?._id}`} className="text-amber-700 hover:underline text-sm">See More</Link>
          </div>
        </div>
 
      </div>
      <Footer/>
    </div>
  );
}
